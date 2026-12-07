import crypto from "crypto";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import UserActivity from "../models/UserActivity.js";
import { signToken } from "../utils/jwt.js";

export async function register(req, res, next) {
  try {
    const { name, email, password, targetRole } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res
        .status(400)
        .json({ message: "Name, valid email, and password (min 6 chars) are required." });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      targetRole: targetRole || "Full Stack Developer",
    });

    await UserActivity.create({
      userId: user._id,
      action: "Account Registered",
      details: `Joined SmartHire AI targeting ${user.targetRole}`,
    });

    const token = signToken(user._id);
    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        targetRole: user.targetRole,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = signToken(user._id);
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        targetRole: user.targetRole,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required." });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.json({
        message: "If that email exists, a reset token has been generated.",
      });
    }

    const rawToken = crypto.randomBytes(20).toString("hex");
    user.resetToken = crypto.createHash("sha256").update(rawToken).digest("hex");
    user.resetTokenExpiry = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    return res.json({
      message: "Password reset token generated (valid for 30 minutes).",
      resetToken: rawToken,
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "Valid reset token and new password (min 6 chars) are required." });
    }

    const hashed = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetToken: hashed,
      resetTokenExpiry: { $gt: new Date() },
    }).select("+resetToken +resetTokenExpiry");

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset token." });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    return res.json({ message: "Password reset successful. You can now log in." });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  return res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      targetRole: req.user.targetRole,
    },
  });
}

export async function updateMe(req, res, next) {
  try {
    const { name, targetRole } = req.body;
    if (name) req.user.name = name.trim();
    if (targetRole) req.user.targetRole = targetRole.trim();
    await req.user.save();

    return res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        targetRole: req.user.targetRole,
      },
    });
  } catch (err) {
    next(err);
  }
}
