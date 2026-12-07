import mongoose from "mongoose";
import JobApplication, {
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
  WORK_MODES,
} from "../models/JobApplication.js";
import ApplicationStatusHistory from "../models/ApplicationStatusHistory.js";
import ApplicationActivity, { ACTIVITY_TYPES } from "../models/ApplicationActivity.js";
import Resume from "../models/Resume.js";
import UserActivity from "../models/UserActivity.js";

const RESPONSE_STATUSES = new Set([
  "Under Review",
  "Assessment",
  "Interview Scheduled",
  "Interview Completed",
  "Offer Received",
  "Rejected",
]);

const INTERVIEW_REACHED_STATUSES = new Set([
  "Interview Scheduled",
  "Interview Completed",
  "Offer Received",
]);

function mapStatusToActivityType(status) {
  switch (status) {
    case "Assessment":
      return "Assessment Received";
    case "Interview Scheduled":
      return "Interview Scheduled";
    case "Interview Completed":
      return "Interview Completed";
    case "Offer Received":
      return "Offer Received";
    case "Rejected":
      return "Rejection Received";
    default:
      return "Status Changed";
  }
}

function validateApplicationPayload(body, isUpdate = false) {
  const errors = [];
  if (!isUpdate || body.companyName !== undefined) {
    if (!String(body.companyName || "").trim()) {
      errors.push("Company Name is required.");
    }
  }
  if (!isUpdate || body.jobTitle !== undefined) {
    if (!String(body.jobTitle || "").trim()) {
      errors.push("Job Title is required.");
    }
  }
  if (body.workMode && !WORK_MODES.includes(body.workMode)) {
    errors.push(`Invalid workMode. Must be one of: ${WORK_MODES.join(", ")}.`);
  }
  if (body.employmentType && !EMPLOYMENT_TYPES.includes(body.employmentType)) {
    errors.push(`Invalid employmentType. Must be one of: ${EMPLOYMENT_TYPES.join(", ")}.`);
  }
  if (body.source && !APPLICATION_SOURCES.includes(body.source)) {
    errors.push(`Invalid source. Must be one of: ${APPLICATION_SOURCES.join(", ")}.`);
  }
  if (body.currentStatus && !APPLICATION_STATUSES.includes(body.currentStatus)) {
    errors.push(`Invalid status. Must be one of: ${APPLICATION_STATUSES.join(", ")}.`);
  }
  if (body.jobUrl && String(body.jobUrl).trim()) {
    try {
      const parsed = new URL(String(body.jobUrl).trim());
      if (!["http:", "https:"].includes(parsed.protocol)) {
        errors.push("Job Posting URL must start with http:// or https://.");
      }
    } catch {
      errors.push("Job Posting URL must be a valid URL.");
    }
  }
  const recruiterEmail = body.recruiterDetails?.email ?? body.recruiterEmail;
  if (recruiterEmail && String(recruiterEmail).trim()) {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(recruiterEmail).trim());
    if (!emailOk) {
      errors.push("Recruiter Email must be a valid email address.");
    }
  }
  return errors;
}

export async function getTrackerDashboard(req, res, next) {
  try {
    const userId = req.user._id;
    const applications = await JobApplication.find({ userId })
      .sort({ applicationDate: -1, createdAt: -1 })
      .lean();

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const submittedApps = applications.filter((a) => a.currentStatus !== "Interested");
    const submittedCount = submittedApps.length;

    const totalApplications = applications.length;
    const submittedThisMonth = submittedApps.filter(
      (a) => new Date(a.applicationDate || a.createdAt) >= startOfMonth
    ).length;
    const underReview = applications.filter((a) => a.currentStatus === "Under Review").length;
    const assessmentsReceived = applications.filter((a) => a.currentStatus === "Assessment").length;
    const interviewsScheduled = applications.filter(
      (a) => a.currentStatus === "Interview Scheduled"
    ).length;
    const rejected = applications.filter((a) => a.currentStatus === "Rejected").length;
    const offersReceived = applications.filter((a) => a.currentStatus === "Offer Received").length;
    const pendingFollowUps = applications.filter(
      (a) =>
        (a.currentStatus === "Applied" || a.currentStatus === "Under Review") &&
        new Date(a.updatedAt || a.applicationDate || a.createdAt) <= sevenDaysAgo
    ).length;

    // Response Rate & Interview Conversion Rate using submitted applications
    const respondedCount = submittedApps.filter((a) =>
      RESPONSE_STATUSES.has(a.currentStatus)
    ).length;
    const interviewReachedCount = submittedApps.filter((a) =>
      INTERVIEW_REACHED_STATUSES.has(a.currentStatus)
    ).length;

    const responseRate =
      submittedCount > 0 ? Math.round((respondedCount / submittedCount) * 100) : 0;
    const interviewConversionRate =
      submittedCount > 0 ? Math.round((interviewReachedCount / submittedCount) * 100) : 0;

    // Status distribution for Donut Chart
    const statusDistribution = APPLICATION_STATUSES.map((status) => ({
      status,
      count: applications.filter((a) => a.currentStatus === status).length,
    })).filter((item) => item.count > 0);

    // Application Activity Chart (last 14 days)
    const activityMap = new Map();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      activityMap.set(key, {
        date: key,
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        applications: 0,
      });
    }
    for (const app of applications) {
      const key = new Date(app.applicationDate || app.createdAt).toISOString().slice(0, 10);
      if (activityMap.has(key)) {
        activityMap.get(key).applications += 1;
      }
    }
    const activityChart = Array.from(activityMap.values());

    // Weekly Job Search Activity (last 6 weeks)
    const weeklyActivity = [];
    for (let w = 5; w >= 0; w--) {
      const weekEnd = new Date(now);
      weekEnd.setHours(23, 59, 59, 999);
      weekEnd.setDate(now.getDate() - w * 7);
      const weekStart = new Date(weekEnd);
      weekStart.setDate(weekEnd.getDate() - 6);
      weekStart.setHours(0, 0, 0, 0);

      const inWeek = applications.filter((a) => {
        const dt = new Date(a.applicationDate || a.createdAt);
        return dt >= weekStart && dt <= weekEnd;
      });
      const interviewsInWeek = inWeek.filter((a) =>
        INTERVIEW_REACHED_STATUSES.has(a.currentStatus)
      ).length;
      const responsesInWeek = inWeek.filter((a) =>
        RESPONSE_STATUSES.has(a.currentStatus)
      ).length;

      weeklyActivity.push({
        week: weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        applications: inWeek.length,
        interviews: interviewsInWeek,
        responses: responsesInWeek,
      });
    }

    const recentApplications = applications.slice(0, 6);

    return res.json({
      kpis: {
        totalApplications,
        submittedThisMonth,
        underReview,
        assessmentsReceived,
        interviewsScheduled,
        rejected,
        offersReceived,
        pendingFollowUps,
      },
      rates: {
        responseRate,
        respondedCount,
        submittedCount,
        interviewConversionRate,
        interviewReachedCount,
      },
      activityChart,
      statusDistribution,
      weeklyActivity,
      recentApplications,
    });
  } catch (err) {
    next(err);
  }
}

export async function listTrackerApplications(req, res, next) {
  try {
    const { search, status, workMode, source, dateFrom, dateTo } = req.query;
    const filter = { userId: req.user._id };

    if (status && status !== "All") {
      filter.currentStatus = status;
    }
    if (workMode && workMode !== "All") {
      filter.workMode = workMode;
    }
    if (source && source !== "All") {
      filter.source = source;
    }
    if (dateFrom || dateTo) {
      filter.applicationDate = {};
      if (dateFrom) filter.applicationDate.$gte = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        filter.applicationDate.$lte = end;
      }
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ companyName: regex }, { jobTitle: regex }, { location: regex }];
    }

    const items = await JobApplication.find(filter)
      .populate("resumeId", "filename versionLabel")
      .sort({ applicationDate: -1, createdAt: -1 })
      .lean();

    return res.json({ count: items.length, items });
  } catch (err) {
    next(err);
  }
}

export async function getTrackerApplicationById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid application ID." });
    }

    const application = await JobApplication.findOne({
      _id: req.params.id,
      userId: req.user._id,
    })
      .populate("resumeId", "filename versionLabel fileType createdAt")
      .lean();

    if (!application) {
      return res.status(404).json({ message: "Application not found." });
    }

    const [statusHistory, activities] = await Promise.all([
      ApplicationStatusHistory.find({
        applicationId: application._id,
        userId: req.user._id,
      })
        .sort({ changedAt: -1 })
        .lean(),
      ApplicationActivity.find({
        applicationId: application._id,
        userId: req.user._id,
      })
        .sort({ timestamp: -1 })
        .lean(),
    ]);

    return res.json({ application, statusHistory, activities });
  } catch (err) {
    next(err);
  }
}

export async function createTrackerApplication(req, res, next) {
  try {
    const errors = validateApplicationPayload(req.body, false);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    let resumeId = req.body.resumeId || null;
    let resumeVersion = (req.body.resumeVersion || "").trim();
    if (resumeId) {
      if (!mongoose.isValidObjectId(resumeId)) {
        return res.status(400).json({ message: "Invalid resumeId." });
      }
      const resumeDoc = await Resume.findOne({ _id: resumeId, userId: req.user._id }).lean();
      if (!resumeDoc) {
        return res.status(404).json({ message: "Selected resume not found." });
      }
      if (!resumeVersion) {
        resumeVersion = `${resumeDoc.filename} (${resumeDoc.versionLabel || "v1"})`;
      }
    }

    const currentStatus = req.body.currentStatus || "Applied";
    const applicationDate = req.body.applicationDate
      ? new Date(req.body.applicationDate)
      : new Date();

    const doc = await JobApplication.create({
      userId: req.user._id,
      companyName: req.body.companyName.trim(),
      jobTitle: req.body.jobTitle.trim(),
      jobDescription: (req.body.jobDescription || "").trim(),
      location: (req.body.location || "").trim(),
      workMode: req.body.workMode || "Hybrid",
      employmentType: req.body.employmentType || "Full-time",
      experienceRequired: (req.body.experienceRequired || "").trim(),
      salaryRange: (req.body.salaryRange || "").trim(),
      jobUrl: (req.body.jobUrl || "").trim(),
      applicationDate,
      deadline: req.body.deadline ? new Date(req.body.deadline) : null,
      source: req.body.source || "LinkedIn",
      resumeId,
      resumeVersion,
      coverLetter: (req.body.coverLetter || "").trim(),
      recruiterDetails: {
        name: (req.body.recruiterDetails?.name ?? req.body.recruiterName ?? "").trim(),
        email: (req.body.recruiterDetails?.email ?? req.body.recruiterEmail ?? "").trim(),
      },
      currentStatus,
      matchScore:
        req.body.matchScore !== undefined && req.body.matchScore !== null && req.body.matchScore !== ""
          ? Number(req.body.matchScore)
          : null,
      notes: (req.body.notes || "").trim(),
    });

    await ApplicationStatusHistory.create({
      applicationId: doc._id,
      userId: req.user._id,
      previousStatus: "",
      newStatus: currentStatus,
      notes: "Initial application record created.",
    });

    const activitiesToCreate = [
      {
        applicationId: doc._id,
        userId: req.user._id,
        activityType: "Application Created",
        description: `Created application for ${doc.jobTitle} at ${doc.companyName}.`,
      },
    ];
    if (currentStatus !== "Interested" && resumeVersion) {
      activitiesToCreate.push({
        applicationId: doc._id,
        userId: req.user._id,
        activityType: "Resume Submitted",
        description: `Submitted with ${resumeVersion}.`,
      });
    }
    await ApplicationActivity.insertMany(activitiesToCreate);

    await UserActivity.create({
      userId: req.user._id,
      action: "Job Application Logged",
      details: `${doc.jobTitle} at ${doc.companyName} (${doc.currentStatus})`,
    });

    return res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}

export async function updateTrackerApplication(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid application ID." });
    }

    const errors = validateApplicationPayload(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const existing = await JobApplication.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!existing) {
      return res.status(404).json({ message: "Application not found." });
    }

    const previousStatus = existing.currentStatus;

    const editableFields = [
      "companyName",
      "jobTitle",
      "jobDescription",
      "location",
      "workMode",
      "employmentType",
      "experienceRequired",
      "salaryRange",
      "jobUrl",
      "source",
      "resumeVersion",
      "coverLetter",
      "currentStatus",
      "notes",
    ];
    for (const field of editableFields) {
      if (req.body[field] !== undefined) {
        existing[field] =
          typeof req.body[field] === "string" ? req.body[field].trim() : req.body[field];
      }
    }

    if (req.body.applicationDate !== undefined) {
      existing.applicationDate = req.body.applicationDate
        ? new Date(req.body.applicationDate)
        : existing.applicationDate;
    }
    if (req.body.deadline !== undefined) {
      existing.deadline = req.body.deadline ? new Date(req.body.deadline) : null;
    }
    if (req.body.resumeId !== undefined) {
      if (req.body.resumeId) {
        if (!mongoose.isValidObjectId(req.body.resumeId)) {
          return res.status(400).json({ message: "Invalid resumeId." });
        }
        const resumeDoc = await Resume.findOne({
          _id: req.body.resumeId,
          userId: req.user._id,
        }).lean();
        if (!resumeDoc) {
          return res.status(404).json({ message: "Selected resume not found." });
        }
        existing.resumeId = resumeDoc._id;
        if (!req.body.resumeVersion) {
          existing.resumeVersion = `${resumeDoc.filename} (${resumeDoc.versionLabel || "v1"})`;
        }
      } else {
        existing.resumeId = null;
      }
    }
    if (req.body.recruiterDetails !== undefined || req.body.recruiterName !== undefined || req.body.recruiterEmail !== undefined) {
      existing.recruiterDetails = {
        name: (
          req.body.recruiterDetails?.name ??
          req.body.recruiterName ??
          existing.recruiterDetails?.name ??
          ""
        ).trim(),
        email: (
          req.body.recruiterDetails?.email ??
          req.body.recruiterEmail ??
          existing.recruiterDetails?.email ??
          ""
        ).trim(),
      };
    }

    await existing.save();

    if (req.body.currentStatus && req.body.currentStatus !== previousStatus) {
      await ApplicationStatusHistory.create({
        applicationId: existing._id,
        userId: req.user._id,
        previousStatus,
        newStatus: existing.currentStatus,
        notes: (req.body.statusNote || "").trim(),
      });
      await ApplicationActivity.create({
        applicationId: existing._id,
        userId: req.user._id,
        activityType: mapStatusToActivityType(existing.currentStatus),
        description: `Status updated from ${previousStatus} to ${existing.currentStatus}.`,
      });
    }

    return res.json(existing);
  } catch (err) {
    next(err);
  }
}

export async function updateTrackerStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid application ID." });
    }

    const newStatus = req.body.status || req.body.currentStatus;
    if (!APPLICATION_STATUSES.includes(newStatus)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: ${APPLICATION_STATUSES.join(", ")}.`,
      });
    }

    const existing = await JobApplication.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!existing) {
      return res.status(404).json({ message: "Application not found." });
    }

    const previousStatus = existing.currentStatus;
    if (previousStatus === newStatus && !req.body.notes) {
      return res.json(existing);
    }

    existing.currentStatus = newStatus;
    await existing.save();

    if (previousStatus !== newStatus) {
      await ApplicationStatusHistory.create({
        applicationId: existing._id,
        userId: req.user._id,
        previousStatus,
        newStatus,
        notes: (req.body.notes || "").trim(),
      });

      await ApplicationActivity.create({
        applicationId: existing._id,
        userId: req.user._id,
        activityType: mapStatusToActivityType(newStatus),
        description: `Moved from ${previousStatus} to ${newStatus}${
          req.body.notes ? ` — ${req.body.notes.trim()}` : ""
        }.`,
      });
    }

    return res.json(existing);
  } catch (err) {
    next(err);
  }
}

export async function addApplicationActivity(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid application ID." });
    }

    const appDoc = await JobApplication.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!appDoc) {
      return res.status(404).json({ message: "Application not found." });
    }

    const description = String(req.body.description || "").trim();
    if (!description) {
      return res.status(400).json({ message: "Activity description is required." });
    }

    const activityType = ACTIVITY_TYPES.includes(req.body.activityType)
      ? req.body.activityType
      : "Custom";

    const activity = await ApplicationActivity.create({
      applicationId: appDoc._id,
      userId: req.user._id,
      activityType,
      description,
      timestamp: req.body.timestamp ? new Date(req.body.timestamp) : new Date(),
    });

    return res.status(201).json(activity);
  } catch (err) {
    next(err);
  }
}

export async function deleteTrackerApplication(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid application ID." });
    }

    const deleted = await JobApplication.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: "Application not found." });
    }

    await Promise.all([
      ApplicationStatusHistory.deleteMany({ applicationId: deleted._id, userId: req.user._id }),
      ApplicationActivity.deleteMany({ applicationId: deleted._id, userId: req.user._id }),
    ]);

    return res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
}

export async function listStatusHistory(req, res, next) {
  try {
    const items = await ApplicationStatusHistory.find({ userId: req.user._id })
      .populate("applicationId", "companyName jobTitle currentStatus")
      .sort({ changedAt: -1 })
      .limit(100)
      .lean();
    return res.json({ count: items.length, items });
  } catch (err) {
    next(err);
  }
}
