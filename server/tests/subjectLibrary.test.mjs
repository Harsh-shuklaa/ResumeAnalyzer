import assert from "node:assert/strict";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "../src/app.js";
import User from "../src/models/User.js";
import Subject from "../src/models/subjectLibrary/Subject.js";
import CurriculumPhase from "../src/models/subjectLibrary/CurriculumPhase.js";
import CurriculumModule from "../src/models/subjectLibrary/CurriculumModule.js";
import CurriculumTopic from "../src/models/subjectLibrary/CurriculumTopic.js";
import Lesson from "../src/models/subjectLibrary/Lesson.js";
import Question from "../src/models/subjectLibrary/Question.js";
import LearningResource from "../src/models/subjectLibrary/LearningResource.js";
import CurriculumVersion from "../src/models/subjectLibrary/CurriculumVersion.js";
import CurriculumReview from "../src/models/subjectLibrary/CurriculumReview.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

await mongoose.connect(process.env.MONGODB_URI);

const server = await new Promise((resolve) => {
  const s = app.listen(0, "127.0.0.1", () => resolve(s));
});
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/api`;

const ts = Date.now();
let adminId = null;
let userId = null;
let subjectId = null;

async function req(method, urlPath, token, body) {
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

try {
  // Register regular user and admin user
  const uReg = await req("POST", "/auth/register", null, {
    name: "Normal User",
    email: `sublib_user_${ts}@example.com`,
    password: "TestPassword123!",
  });
  assert.equal(uReg.status, 201);
  userId = uReg.data.user?._id || uReg.data.user?.id;
  const userToken = uReg.data.token;

  const aReg = await req("POST", "/auth/register", null, {
    name: "Admin User",
    email: `sublib_admin_${ts}@example.com`,
    password: "TestPassword123!",
  });
  assert.equal(aReg.status, 201);
  adminId = aReg.data.user?._id || aReg.data.user?.id;
  await User.updateOne({ _id: adminId }, { $set: { role: "admin" } });
  const adminToken = aReg.data.token;

  // 1. Authorization test: normal user cannot create subject
  const unauthCreate = await req("POST", "/subjects", userToken, {
    name: "Unauthorized Subject",
  });
  assert.equal(unauthCreate.status, 403);
  console.log("PASS 1: Non-admin blocked with 403");

  // 2. API validation test: missing subject name
  const badSubject = await req("POST", "/subjects", adminToken, {});
  assert.equal(badSubject.status, 400);
  console.log("PASS 2: Empty subject name rejected with 400");

  // 3. Subject creation
  const subRes = await req("POST", "/subjects", adminToken, {
    name: `DSA Test ${ts}`,
    category: "Core Computer Science",
    primaryLanguage: "Java",
    description: "Test DSA curriculum",
  });
  assert.equal(subRes.status, 201);
  subjectId = subRes.data.subject._id;
  assert.equal(subRes.data.subject.status, "Draft");
  console.log("PASS 3: Subject created in Draft");

  // Draft subject should NOT be visible to public user
  const pubBefore = await req("GET", `/subjects/${subjectId}`, userToken);
  assert.equal(pubBefore.status, 404);
  console.log("PASS 4: Draft subject hidden from public read API");

  // 4. Phase, Module, and 2 Topics creation
  const phaseRes = await req("POST", "/curriculum/phases", adminToken, {
    subjectId,
    title: "Phase 1: Foundations",
  });
  assert.equal(phaseRes.status, 201);
  const phaseId = phaseRes.data.phase._id;

  const modRes = await req("POST", "/curriculum/modules", adminToken, {
    subjectId,
    phaseId,
    title: "Module 1: Arrays",
  });
  assert.equal(modRes.status, 201);
  const moduleId = modRes.data.module._id;

  const t1Res = await req("POST", "/curriculum/topics", adminToken, {
    subjectId,
    phaseId,
    moduleId,
    title: "Arrays Basics",
    subtopics: [{ title: "Traversal", sequence: 1 }],
  });
  assert.equal(t1Res.status, 201);
  const t1Id = t1Res.data.topic._id;

  const t2Res = await req("POST", "/curriculum/topics", adminToken, {
    subjectId,
    phaseId,
    moduleId,
    title: "Binary Search",
    prerequisites: [{ topicId: t1Id, type: "required" }],
  });
  assert.equal(t2Res.status, 201);
  const t2Id = t2Res.data.topic._id;
  console.log("PASS 5: Phase, Module, Topics & valid prerequisite created");

  // 5. Circular dependency detection: make t1 depend on t2 (t1 -> t2 -> t1)
  const cycleRes = await req("PUT", `/curriculum/topics/${t1Id}`, adminToken, {
    prerequisites: [{ topicId: t2Id, type: "required" }],
  });
  assert.equal(cycleRes.status, 400);
  assert.match(cycleRes.data.message, /Circular prerequisite dependency/i);
  console.log("PASS 6: Circular prerequisite dependency blocked with 400");

  // 6. Invalid reference test
  const badRefRes = await req("POST", "/lessons", adminToken, {
    topicId: "not-a-valid-id",
    title: "Bad Lesson",
  });
  assert.equal(badRefRes.status, 400);
  console.log("PASS 7: Invalid ObjectId rejected with 400");

  // 7. Lesson management
  const lessonRes = await req("POST", "/lessons", adminToken, {
    topicId: t1Id,
    title: "Array Memory Layout",
    detailedTheory: "Contiguous memory allocation...",
    codeExamples: [{ language: "Java", title: "Traversal", code: "for (int x : arr) {}" }],
  });
  assert.equal(lessonRes.status, 201);
  const lessonUpd = await req("PUT", `/lessons/${lessonRes.data.lesson._id}`, adminToken, {
    estimatedMinutes: 30,
  });
  assert.equal(lessonUpd.status, 200);
  console.log("PASS 8: Lesson created & updated");

  // 8. Question management
  const qRes = await req("POST", "/questions", adminToken, {
    topicId: t2Id,
    category: "Coding",
    title: "Binary Search",
    problemStatement: "Find target index in sorted array.",
    difficulty: "Easy",
    complexity: { time: "O(log n)", space: "O(1)" },
  });
  assert.equal(qRes.status, 201);
  console.log("PASS 9: Question created");

  // 9. Resource creation, broken report, and verification
  const rRes = await req("POST", "/resources", adminToken, {
    topicId: t2Id,
    title: "Binary Search Article",
    url: "https://www.geeksforgeeks.org/binary-search/",
    platform: "GeeksforGeeks",
    resourceType: "Article",
  });
  assert.equal(rRes.status, 201);
  const resId = rRes.data.resource._id;

  const brokenRes = await req("POST", `/resources/${resId}/report-broken`, userToken, {
    reason: "404 check",
  });
  assert.equal(brokenRes.status, 200);
  assert.equal(brokenRes.data.resource.verificationStatus, "Broken");

  const verifyRes = await req("PUT", `/resources/${resId}`, adminToken, {
    verificationStatus: "Verified",
  });
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.data.resource.verificationStatus, "Verified");
  console.log("PASS 10: Resource created, flagged broken, and verified");

  // 10. Publishing workflow & versioning
  const subRev = await req("POST", `/curriculum/${subjectId}/submit-review`, adminToken, {});
  assert.equal(subRev.status, 200);
  assert.equal(subRev.data.subject.status, "Under Review");

  const verCur = await req("POST", `/curriculum/${subjectId}/verify`, adminToken, {});
  assert.equal(verCur.status, 200);
  assert.equal(verCur.data.subject.status, "Verified");

  const pubCur = await req("POST", `/curriculum/${subjectId}/publish`, adminToken, {
    releaseNotes: "Initial v1 release",
  });
  assert.equal(pubCur.status, 200);
  assert.equal(pubCur.data.subject.status, "Published");
  assert.equal(pubCur.data.subject.currentVersion, 1);

  // Now public user CAN read the published subject
  const pubAfter = await req("GET", `/subjects/${subjectId}/curriculum`, userToken);
  assert.equal(pubAfter.status, 200);
  assert.equal(pubAfter.data.stats.topicsCount, 2);
  console.log("PASS 11: Publishing workflow + v1 snapshot + public read verified");

  console.log("ALL_SUBJECT_LIBRARY_TESTS_PASSED");
} finally {
  if (subjectId) {
    await Promise.all([
      Subject.deleteMany({ _id: subjectId }),
      CurriculumPhase.deleteMany({ subjectId }),
      CurriculumModule.deleteMany({ subjectId }),
      CurriculumTopic.deleteMany({ subjectId }),
      Lesson.deleteMany({ subjectId }),
      Question.deleteMany({ subjectId }),
      LearningResource.deleteMany({ subjectId }),
      CurriculumVersion.deleteMany({ subjectId }),
      CurriculumReview.deleteMany({ subjectId }),
    ]);
  }
  await User.deleteMany({ _id: { $in: [adminId, userId].filter(Boolean) } });
  server.close();
  await mongoose.disconnect();
}
