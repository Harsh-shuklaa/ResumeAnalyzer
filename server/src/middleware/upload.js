import multer from "multer";

const ALLOWED_EXTENSIONS = [".pdf", ".docx"];

const storage = multer.memoryStorage();

export const uploadResume = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const lower = (file.originalname || "").toLowerCase();
    const ok = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!ok) {
      return cb(new Error("Only PDF and DOCX resume files are allowed."));
    }
    cb(null, true);
  },
});

export const uploadProjectZip = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB max
  fileFilter: (req, file, cb) => {
    const lower = (file.originalname || "").toLowerCase();
    if (!lower.endsWith(".zip")) {
      return cb(new Error("Only .zip project archives are allowed."));
    }
    cb(null, true);
  },
});
