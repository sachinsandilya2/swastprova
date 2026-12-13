import dns from "node:dns";
dns.setDefaultResultOrder("ipv4first");

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import multer from "multer";

import {
  askGemini,
  generateSVIInsight,
  analyzeVoiceWithGemini,
} from "./gemini.js";

import { analyzeAssessment } from "./services/assessmentAI.js";
import { calculateSVI } from "./services/sviEngine.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

/* =========================================================
   MIDDLEWARE
========================================================= */

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://swastprova.vercel.app",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      console.log("CORS blocked origin:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "10mb" }));

/* =========================================================
   MULTER - VOICE AUDIO UPLOAD
========================================================= */

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB
  },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = [
      "audio/webm",
      "audio/ogg",
      "audio/wav",
      "audio/x-wav",
      "audio/mpeg",
      "audio/mp3",
      "audio/mp4",
      "audio/m4a",
    ];

    const baseMimeType = String(file.mimetype || "")
      .split(";")[0]
      .trim()
      .toLowerCase();

    if (allowedMimeTypes.includes(baseMimeType)) {
      cb(null, true);
    } else {
      console.log("Unsupported audio type:", file.mimetype);
      cb(new Error(`Unsupported audio format: ${file.mimetype}`));
    }
  },
});

/* =========================================================
   ENVIRONMENT CHECK
========================================================= */

console.log("=================================");
console.log("SWASTPROVA BACKEND");
console.log("=================================");
console.log(
  "GEMINI_API_KEY:",
  process.env.GEMINI_API_KEY ? "Loaded" : "Missing"
);
console.log(
  "BREVO_API_KEY:",
  process.env.BREVO_API_KEY ? "Loaded" : "Missing"
);
console.log("EMAIL_USER:", process.env.EMAIL_USER ? "Loaded" : "Missing");
console.log("EMAIL_PASS:", process.env.EMAIL_PASS ? "Loaded" : "Missing");
console.log(
  "ADMIN_EMAIL:",
  process.env.ADMIN_EMAIL || "swastprova@gmail.com"
);
console.log("PORT:", PORT);

/* =========================================================
   EMAIL CONFIGURATION (BREVO HTTPS API + IPv4 SMTP FALLBACK)
========================================================= */

const createTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    family: 4,
    auth: {
      user: process.env.EMAIL_USER.trim(),
      pass: process.env.EMAIL_PASS.replace(/\s+/g, ""),
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });
};

const transporter = createTransporter();

if (process.env.BREVO_API_KEY) {
  console.log("✅ EMAIL READY: Using Brevo HTTPS API (Port 443)");
} else if (transporter) {
  transporter.verify((error) => {
    if (error) {
      console.error("❌ NODEMAILER SMTP ERROR:", error.message);
    } else {
      console.log("✅ NODEMAILER IPv4 SMTP READY");
    }
  });
} else {
  console.warn(
    "⚠️ No email provider configured (Set BREVO_API_KEY or EMAIL_USER/EMAIL_PASS)."
  );
}

const sendEmail = async ({ to, subject, html, text, replyTo }) => {
  const senderEmail = (
    process.env.EMAIL_USER || "swastprova@gmail.com"
  ).trim();

  // 1. Primary: Brevo HTTPS API (Bypasses Render SMTP port blocks completely)
  if (process.env.BREVO_API_KEY) {
    const payload = {
      sender: { name: "SWASTPROVA", email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html || `<p>${text || ""}</p>`,
    };

    if (replyTo) {
      payload.replyTo = { email: replyTo };
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY.trim(),
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Brevo API Error (${response.status}): ${errText}`);
    }

    return true;
  }

  // 2. Fallback: IPv4 Gmail SMTP via Nodemailer
  if (!transporter) {
    throw new Error(
      "Email service not configured. Add BREVO_API_KEY or EMAIL_USER/EMAIL_PASS."
    );
  }

  await transporter.sendMail({
    from: senderEmail,
    to,
    replyTo,
    subject,
    text,
    html,
  });

  return true;
};

/* =========================================================
   HELPERS & OTP STORAGE
========================================================= */

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const getAdminEmail = (overrideEmail) => {
  if (overrideEmail && emailRegex.test(String(overrideEmail).trim())) {
    return String(overrideEmail).trim().toLowerCase();
  }
  return (process.env.ADMIN_EMAIL || "swastprova@gmail.com").trim();
};

const loginOTPs = new Map();
const registerOTPs = new Map();

/* =========================================================
   ROOT & HEALTH ROUTES
========================================================= */

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "SWASTPROVA Backend is running 🚀",
    status: "online",
  });
});

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "SWASTPROVA backend healthy",
    timestamp: new Date().toISOString(),
  });
});

/* =========================================================
   LOGIN - SEND OTP
========================================================= */

app.post("/login", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    const otp = generateOTP();

    loginOTPs.set(normalizedEmail, {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    await sendEmail({
      to: normalizedEmail,
      subject: "SWASTPROVA Login OTP",
      text: `Your SWASTPROVA login OTP is: ${otp}\n\nThis OTP is valid for 5 minutes.\n\nIf you did not request this login, please ignore this email.\n\nSWASTPROVA Team`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:30px;border:1px solid #ddd;border-radius:12px;">
          <h2>SWASTPROVA Login</h2>
          <p>Your login OTP is:</p>
          <div style="font-size:32px;font-weight:bold;letter-spacing:8px;margin:25px 0;">
            ${otp}
          </div>
          <p>This OTP is valid for <strong>5 minutes</strong>.</p>
          <p>If you did not request this login, please ignore this email.</p>
          <hr />
          <p>SWASTPROVA Team</p>
        </div>
      `,
    });

    console.log(`Login OTP sent to ${normalizedEmail}`);

    return res.json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error("LOGIN OTP ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to send login OTP",
    });
  }
});

/* =========================================================
   LOGIN - VERIFY OTP
========================================================= */

app.post("/login/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const record = loginOTPs.get(normalizedEmail);

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please request a new OTP.",
      });
    }

    if (Date.now() > record.expiresAt) {
      loginOTPs.delete(normalizedEmail);
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    if (String(otp).trim() !== record.otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    loginOTPs.delete(normalizedEmail);

    return res.json({
      success: true,
      message: "Login successful",
      user: {
        email: normalizedEmail,
      },
    });
  } catch (error) {
    console.error("VERIFY LOGIN OTP ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to verify OTP",
    });
  }
});

/* =========================================================
   LOGIN - RESEND OTP
========================================================= */

app.post("/login/resend-otp", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    const otp = generateOTP();

    loginOTPs.set(normalizedEmail, {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    await sendEmail({
      to: normalizedEmail,
      subject: "SWASTPROVA New Login OTP",
      text: `Your new SWASTPROVA login OTP is: ${otp}\n\nThis OTP is valid for 5 minutes.\n\nSWASTPROVA Team`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:30px;border:1px solid #ddd;border-radius:12px;">
          <h2>SWASTPROVA</h2>
          <p>Your new login OTP is:</p>
          <h1 style="letter-spacing:8px;">${otp}</h1>
          <p>This OTP is valid for <strong>5 minutes</strong>.</p>
        </div>
      `,
    });

    console.log(`Login OTP resent to ${normalizedEmail}`);

    return res.json({
      success: true,
      message: "New OTP sent successfully",
    });
  } catch (error) {
    console.error("RESEND LOGIN OTP ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to resend login OTP",
    });
  }
});

/* =========================================================
   REGISTER - SEND OTP (+ ADMIN CITY & AGE REPORT)
========================================================= */

app.post("/register/send-otp", async (req, res) => {
  try {
    const { adminEmail, name, email, age, gender, nearCity, password } =
      req.body;

    console.log("Register OTP request received:", {
      name,
      email,
      age,
      gender,
      nearCity,
    });

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const otp = generateOTP();

    registerOTPs.set(normalizedEmail, {
      otp,
      name: name.trim(),
      email: normalizedEmail,
      age: age || "",
      gender: gender || "",
      nearCity: nearCity || "",
      password,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    // 1. Send OTP to the user
    await sendEmail({
      to: normalizedEmail,
      subject: "SWASTPROVA Registration OTP",
      text: `Hello ${name},\n\nYour SWASTPROVA registration OTP is: ${otp}\n\nThis OTP is valid for 5 minutes.\n\nIf you did not request this registration, please ignore this email.\n\nSWASTPROVA Team`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:30px;border:1px solid #ddd;border-radius:12px;">
          <h2>Welcome to SWASTPROVA</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>Your registration OTP is:</p>
          <div style="font-size:32px;font-weight:bold;letter-spacing:8px;margin:25px 0;">
            ${otp}
          </div>
          <p>This OTP is valid for <strong>5 minutes</strong>.</p>
          <p>If you did not request this registration, please ignore this email.</p>
          <hr />
          <p>SWASTPROVA Team</p>
        </div>
      `,
    });

    // 2. Notify swastprova@gmail.com about new user's city, age & gender
    const adminTarget = getAdminEmail(adminEmail);
    try {
      await sendEmail({
        to: adminTarget,
        replyTo: normalizedEmail,
        subject: `[New User] ${nearCity || "City N/A"} - ${name.trim()} (Age ${age || "N/A"})`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:650px;margin:auto;padding:24px;border:1px solid #dce5e0;border-radius:12px;">
            <h2 style="color:#183f39;margin-top:0;">New User Joined SWASTPROVA</h2>
            <p>A new member just registered on the platform. Here are their city and profile details:</p>
            <hr style="border:none;border-top:1px solid #e5ece8;" />
            <p><strong>Full Name:</strong> ${name.trim()}</p>
            <p><strong>Email:</strong> ${normalizedEmail}</p>
            <p><strong>Age:</strong> ${age || "Not provided"}</p>
            <p><strong>Gender:</strong> ${gender ? String(gender).toUpperCase() : "Not provided"}</p>
            <p><strong>City / Nearest Town:</strong> ${nearCity || "Not provided"}</p>
            <p><strong>Registered At:</strong> ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</p>
          </div>
        `,
      });
    } catch (adminMailErr) {
      console.warn(
        "Admin registration alert failed (OTP still sent):",
        adminMailErr.message
      );
    }

    console.log(`Registration OTP sent to ${normalizedEmail}`);

    return res.json({
      success: true,
      message: "Registration OTP sent successfully",
    });
  } catch (error) {
    console.error("REGISTER SEND OTP ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to send registration OTP",
    });
  }
});

/* =========================================================
   REGISTER - VERIFY OTP
========================================================= */

app.post("/register/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const record = registerOTPs.get(normalizedEmail);

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please request a new OTP.",
      });
    }

    if (Date.now() > record.expiresAt) {
      registerOTPs.delete(normalizedEmail);
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    if (String(otp).trim() !== record.otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    registerOTPs.delete(normalizedEmail);

    return res.json({
      success: true,
      message: "Registration OTP verified successfully",
      user: {
        name: record.name,
        email: record.email,
        age: record.age,
        gender: record.gender,
        nearCity: record.nearCity,
        password: record.password,
        verified: true,
      },
    });
  } catch (error) {
    console.error("REGISTER VERIFY OTP ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to verify registration OTP",
    });
  }
});

/* =========================================================
   REGISTER - RESEND OTP
========================================================= */

app.post("/register/resend-otp", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    const oldRecord = registerOTPs.get(normalizedEmail);
    const userName = name || oldRecord?.name || "User";
    const userPassword = password || oldRecord?.password || "";

    const otp = generateOTP();

    registerOTPs.set(normalizedEmail, {
      otp,
      name: userName,
      email: normalizedEmail,
      age: oldRecord?.age || "",
      gender: oldRecord?.gender || "",
      nearCity: oldRecord?.nearCity || "",
      password: userPassword,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    await sendEmail({
      to: normalizedEmail,
      subject: "SWASTPROVA New Registration OTP",
      text: `Your new SWASTPROVA registration OTP is: ${otp}\n\nThis OTP is valid for 5 minutes.\n\nSWASTPROVA Team`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:30px;border:1px solid #ddd;border-radius:12px;">
          <h2>SWASTPROVA Registration</h2>
          <p>Your new registration OTP is:</p>
          <h1 style="letter-spacing:8px;">${otp}</h1>
          <p>This OTP is valid for <strong>5 minutes</strong>.</p>
        </div>
      `,
    });

    console.log(`Registration OTP resent to ${normalizedEmail}`);

    return res.json({
      success: true,
      message: "New registration OTP sent successfully",
    });
  } catch (error) {
    console.error("REGISTER RESEND OTP ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to resend registration OTP",
    });
  }
});

/* =========================================================
   CONTACT
========================================================= */

app.post("/contact", async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email and message are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    const adminEmail = getAdminEmail();

    await sendEmail({
      to: adminEmail,
      replyTo: normalizedEmail,
      subject: subject || `SWASTPROVA Contact Message from ${name}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:700px;margin:auto;padding:20px;">
          <h2>New Contact Message</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${normalizedEmail}</p>
          <p><strong>Phone:</strong> ${phone || "Not provided"}</p>
          <p><strong>Subject:</strong> ${subject || "Not provided"}</p>
          <hr />
          <p><strong>Message:</strong></p>
          <p>${message}</p>
        </div>
      `,
    });

    console.log("Contact email sent successfully");

    return res.json({
      success: true,
      message: "Message sent successfully",
    });
  } catch (error) {
    console.error("CONTACT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to send message",
    });
  }
});

/* =========================================================
   CONNECT WITH MENTOR
========================================================= */

app.post("/connect-mentor", async (req, res) => {
  try {
    const { name, email, phone, mentorName, mentorEmail, message } = req.body;

    if (!name || !email || !mentorName) {
      return res.status(400).json({
        success: false,
        message: "Name, email and mentor name are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    const adminEmail = getAdminEmail();
    const emailTasks = [];

    emailTasks.push(
      sendEmail({
        to: adminEmail,
        replyTo: normalizedEmail,
        subject: `New Mentor Connection Request - ${name}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:700px;margin:auto;padding:20px;">
            <h2>New Mentor Connection Request</h2>
            <p><strong>User:</strong> ${name}</p>
            <p><strong>Email:</strong> ${normalizedEmail}</p>
            <p><strong>Phone:</strong> ${phone || "Not provided"}</p>
            <p><strong>Mentor:</strong> ${mentorName}</p>
            <hr />
            <p><strong>Message:</strong></p>
            <p>${message || "No message provided"}</p>
          </div>
        `,
      })
    );

    if (mentorEmail && emailRegex.test(mentorEmail.trim())) {
      emailTasks.push(
        sendEmail({
          to: mentorEmail.trim(),
          replyTo: normalizedEmail,
          subject: `New Connection Request from ${name}`,
          html: `
            <div style="font-family:Arial,sans-serif;max-width:700px;margin:auto;padding:20px;">
              <h2>New Mentor Connection Request</h2>
              <p>Hello ${mentorName},</p>
              <p><strong>${name}</strong> wants to connect with you.</p>
              <p><strong>Email:</strong> ${normalizedEmail}</p>
              <p><strong>Phone:</strong> ${phone || "Not provided"}</p>
              <hr />
              <p><strong>Message:</strong></p>
              <p>${message || "No message provided"}</p>
            </div>
          `,
        })
      );
    }

    emailTasks.push(
      sendEmail({
        to: normalizedEmail,
        subject: "SWASTPROVA Mentor Connection Request Received",
        html: `
          <div style="font-family:Arial,sans-serif;max-width:700px;margin:auto;padding:20px;">
            <h2>Connection Request Received</h2>
            <p>Hello ${name},</p>
            <p>Your request to connect with <strong>${mentorName}</strong> has been received successfully.</p>
            <p>The SWASTPROVA team will coordinate the next steps.</p>
            <br />
            <p>SWASTPROVA Team</p>
          </div>
        `,
      })
    );

    await Promise.all(emailTasks);

    console.log("Mentor connection emails sent successfully");

    return res.json({
      success: true,
      message: "Mentor connection request sent successfully",
    });
  } catch (error) {
    console.error("CONNECT MENTOR ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to send mentor connection request",
    });
  }
});

/* =========================================================
   ASSESSMENT ANALYZE
========================================================= */

app.post("/assessment/analyze", async (req, res) => {
  try {
    const { text = "", answers = {} } = req.body || {};

    console.log("=================================");
    console.log("ASSESSMENT REQUEST RECEIVED");
    console.log("=================================");
    console.log("Text:", text);
    console.log("Answers:", answers);

    if (
      !String(text).trim() &&
      (!answers ||
        typeof answers !== "object" ||
        Object.keys(answers).length === 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Assessment information is required.",
      });
    }

    const aiResult = await analyzeAssessment({
      text: String(text),
      answers,
    });

    console.log("AI RESULT:", aiResult);

    const sviResult = calculateSVI(aiResult);

    console.log("=================================");
    console.log("SVI RESULT");
    console.log("=================================");
    console.log("SVI Score:", sviResult.sviScore);
    console.log("Risk Level:", sviResult.riskLevel);
    console.log("Raw Score:", sviResult.rawScore);
    console.log(
      "Maximum Weighted Score:",
      sviResult.maximumPossibleWeightedScore
    );
    console.log("Factors:", sviResult.factors);

    let insight = null;

    try {
      insight = await generateSVIInsight({
        sviScore: sviResult.sviScore,
        riskLevel: sviResult.riskLevel,
        indicators: aiResult.indicators,
        recommendedSupport: aiResult.recommendedSupport,
        factors: sviResult.factors,
        trauma: aiResult.trauma,
      });
    } catch (aiError) {
      console.error("SVI INSIGHT ERROR:", aiError);
    }

    return res.status(200).json({
      success: true,
      sviScore: sviResult.sviScore,
      riskLevel: sviResult.riskLevel,
      riskDescription: sviResult.riskDescription,
      rawScore: sviResult.rawScore,
      maximumPossibleWeightedScore: sviResult.maximumPossibleWeightedScore,
      normalized: sviResult.normalized,
      formula: sviResult.formula,
      indicators: aiResult.indicators,
      recommendedSupport: aiResult.recommendedSupport,
      stress: aiResult.stress,
      fear: aiResult.fear,
      sleep: aiResult.sleep,
      anxiety: aiResult.anxiety,
      socialIsolation: aiResult.socialIsolation,
      trauma: aiResult.trauma,
      urgency: aiResult.urgency,
      confidence: aiResult.confidence,
      factors: sviResult.factors,
      dominantFactor: sviResult.dominantFactor,
      highRiskFactors: sviResult.highRiskFactors,
      urgencyReview: sviResult.urgency,
      supportRecommendation: sviResult.supportRecommendation,
      assessment: aiResult,
      svi: sviResult,
      insight,
    });
  } catch (error) {
    console.error("❌ ASSESSMENT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to analyze assessment",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

/* =========================================================
   AI VOICE ASSESSMENT - PS-94
========================================================= */

app.post("/api/voice-assessment", upload.single("audio"), async (req, res) => {
  try {
    console.log("=================================");
    console.log("VOICE ASSESSMENT REQUEST RECEIVED");
    console.log("=================================");

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Audio file is required.",
      });
    }

    if (!req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: "Audio data could not be read.",
      });
    }

    console.log("Audio MIME:", req.file.mimetype);
    console.log("Audio size:", req.file.size, "bytes");

    let mimeType = req.file.mimetype;

    if (mimeType.includes(";")) {
      mimeType = mimeType.split(";")[0].trim();
    }

    mimeType = mimeType.toLowerCase();

    const supportedAudioTypes = [
      "audio/webm",
      "audio/ogg",
      "audio/wav",
      "audio/x-wav",
      "audio/mpeg",
      "audio/mp3",
      "audio/mp4",
      "audio/m4a",
    ];

    if (!supportedAudioTypes.includes(mimeType)) {
      return res.status(400).json({
        success: false,
        message: `Unsupported audio format: ${mimeType}`,
      });
    }

    const result = await analyzeVoiceWithGemini({
      audioBuffer: req.file.buffer,
      mimeType,
    });

    console.log("VOICE AI RESULT:", result);

    return res.status(200).json({
      success: true,
      voiceStressScore: Number(result.voiceStressScore ?? 0),
      distressScore: Number(result.distressScore ?? 0),
      riskLevel: result.riskLevel || "Unknown",
      voiceMetrics: result.voiceMetrics || {},
      indicators: Array.isArray(result.indicators) ? result.indicators : [],
      recommendedSupport: Array.isArray(result.recommendedSupport)
        ? result.recommendedSupport
        : [],
      summary: result.summary || "",
      message: result.message || "",
      safetyFlag: Boolean(result.safetyFlag),
      safetyPriority: result.safetyPriority || "Normal",
      confidence: result.confidence || "Low",
      analysisSource: result.analysisSource || "Gemini AI Voice Screening",
      monitoringType:
        result.monitoringType || "PS-94 Dynamic Distress Monitoring",
      disclaimer:
        result.disclaimer ||
        "AI-assisted screening only. This is not a medical diagnosis.",
    });
  } catch (error) {
    console.error("❌ VOICE ASSESSMENT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to analyze voice assessment.",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

/* =========================================================
   AI CHAT
========================================================= */

app.post("/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message required",
      });
    }

    console.log("Chat message received:", message);

    const response = await askGemini(message.trim(), history);

    return res.json({
      success: true,
      reply: response,
    });
  } catch (error) {
    console.error("CHAT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process chat",
    });
  }
});

/* =========================================================
   BOOK APPOINTMENT (+ CITY, AGE, ONLINE/OFFLINE TRACKING)
========================================================= */

app.post("/book-appointment", async (req, res) => {
  try {
    const {
      adminEmail,
      customerName,
      customerAge,
      customerEmail,
      customerPhone,
      customerCity,
      customerGender,
      providerName,
      providerRole,
      providerEmail,
      sessionType,
      date,
      time,
      paymentMethod,
      sessionFee,
      message,
    } = req.body;

    console.log("Booking request received:", {
      customerName,
      customerAge,
      customerCity,
      sessionType,
      customerEmail,
      providerName,
      providerEmail,
      date,
      time,
    });

    if (
      !customerName ||
      !customerEmail ||
      !customerPhone ||
      !providerName ||
      !providerEmail ||
      !date ||
      !time
    ) {
      return res.status(400).json({
        success: false,
        message: "Customer, provider, date and time details are required",
      });
    }

    const normalizedCustomerEmail = customerEmail.trim().toLowerCase();
    const normalizedProviderEmail = providerEmail.trim().toLowerCase();

    if (!emailRegex.test(normalizedCustomerEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer email address",
      });
    }

    if (!emailRegex.test(normalizedProviderEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid provider email address",
      });
    }

    const adminTarget = getAdminEmail(adminEmail);
    const modeLabel = (sessionType || "online").toUpperCase();
    const cityLabel = customerCity || "Not specified";

    const adminMail = {
      to: adminTarget,
      replyTo: normalizedCustomerEmail,
      subject: `[${modeLabel} Booking - ${cityLabel}] ${customerName} -> ${providerName}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:700px;margin:auto;padding:24px;border:1px solid #dce5e0;border-radius:12px;">
          <h2 style="color:#183f39;margin-top:0;">New SWASTPROVA Session Booking</h2>
          <p style="background:#e6efe9;color:#183f39;padding:10px 14px;border-radius:8px;font-weight:bold;">
            Mode: ${modeLabel} &nbsp;|&nbsp; City / Area: ${cityLabel}
          </p>
          <hr style="border:none;border-top:1px solid #e5ece8;" />
          <h3>Client Details</h3>
          <p><strong>Name:</strong> ${customerName}</p>
          <p><strong>Age:</strong> ${customerAge || "Not provided"}</p>
          <p><strong>Gender:</strong> ${customerGender ? String(customerGender).toUpperCase() : "Not provided"}</p>
          <p><strong>City / Location:</strong> ${cityLabel}</p>
          <p><strong>Email:</strong> ${normalizedCustomerEmail}</p>
          <p><strong>Phone:</strong> ${customerPhone}</p>
          <h3>Provider Details</h3>
          <p><strong>Name:</strong> ${providerName}</p>
          <p><strong>Role:</strong> ${providerRole || "Provider"}</p>
          <p><strong>Email:</strong> ${normalizedProviderEmail}</p>
          <h3>Session &amp; Payment Details</h3>
          <p><strong>Session Type:</strong> ${modeLabel}</p>
          <p><strong>Date:</strong> ${date}</p>
          <p><strong>Time:</strong> ${time}</p>
          <p><strong>Payment Method:</strong> ${paymentMethod || "Not specified"}</p>
          <p><strong>Session Fee:</strong> ₹${sessionFee || "500"}</p>
          <p><strong>Message / Notes:</strong> ${message || "No message provided"}</p>
        </div>
      `,
    };

    const providerMail = {
      to: normalizedProviderEmail,
      replyTo: normalizedCustomerEmail,
      subject: `New ${modeLabel} Session Request from ${customerName} (${cityLabel})`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:700px;margin:auto;padding:20px;">
          <h2>New Session Request</h2>
          <p>Hello ${providerName},</p>
          <p>You have received a new <strong>${modeLabel}</strong> session request through <strong>SWASTPROVA</strong>.</p>
          <hr />
          <h3>Client</h3>
          <p><strong>Name:</strong> ${customerName}</p>
          <p><strong>Age:</strong> ${customerAge || "Not provided"}</p>
          <p><strong>City:</strong> ${cityLabel}</p>
          <p><strong>Email:</strong> ${normalizedCustomerEmail}</p>
          <p><strong>Phone:</strong> ${customerPhone}</p>
          <h3>Session</h3>
          <p><strong>Mode:</strong> ${modeLabel}</p>
          <p><strong>Date:</strong> ${date}</p>
          <p><strong>Time:</strong> ${time}</p>
          <p><strong>Payment:</strong> ${paymentMethod || "Not specified"}</p>
          <p><strong>Fee:</strong> ₹${sessionFee || "500"}</p>
          <p><strong>Message:</strong> ${message || "No message provided"}</p>
        </div>
      `,
    };

    const customerMail = {
      to: normalizedCustomerEmail,
      subject: `SWASTPROVA ${modeLabel} Session Request Received`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:700px;margin:auto;padding:20px;">
          <h2>Session Request Received</h2>
          <p>Hello ${customerName},</p>
          <p>Your <strong>${modeLabel}</strong> session request has been successfully received.</p>
          <hr />
          <h3>Session Details</h3>
          <p><strong>Provider:</strong> ${providerName}</p>
          <p><strong>Role:</strong> ${providerRole || "Provider"}</p>
          <p><strong>City:</strong> ${cityLabel}</p>
          <p><strong>Date:</strong> ${date}</p>
          <p><strong>Time:</strong> ${time}</p>
          <p><strong>Payment Method:</strong> ${paymentMethod || "Not specified"}</p>
          <p><strong>Session Fee:</strong> ₹${sessionFee || "500"}</p>
          <br />
          <p>You will receive further confirmation from the SWASTPROVA team/provider.</p>
          <br />
          <p>Thank you for choosing SWASTPROVA.</p>
        </div>
      `,
    };

    await Promise.all([
      sendEmail(adminMail),
      sendEmail(providerMail),
      sendEmail(customerMail),
    ]);

    console.log("Booking emails sent successfully");

    return res.json({
      success: true,
      message:
        "Session request sent successfully! Confirmation emails have been sent.",
    });
  } catch (error) {
    console.error("BOOK APPOINTMENT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to process session booking",
    });
  }
});

/* =========================================================
   404 & GLOBAL ERROR HANDLER
========================================================= */

app.use((req, res) => {
  console.log(`404 - ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use((err, req, res, next) => {
  console.error("GLOBAL SERVER ERROR:", err);
  res.status(500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

/* =========================================================
   START SERVER
========================================================= */

app.listen(PORT, () => {
  console.log("=================================");
  console.log(`🚀 SWASTPROVA Backend running on port ${PORT}`);
  console.log(`🌐 http://localhost:${PORT}`);
  console.log("🎙️ Voice Assessment API: /api/voice-assessment");
  console.log("=================================");
});