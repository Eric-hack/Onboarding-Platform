const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const FROM = process.env.EMAIL_FROM || "noreply@teachersfund.com";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

// ─── EMAIL TEMPLATES ──────────────────────────────────────────────────────────

async function sendWelcomeEmail({ to, name, tempPassword, dept }) {
  const subject = "Welcome to OnboardIQ — Your Onboarding Portal Access";
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #1a2533; padding: 24px 32px; border-radius: 8px 8px 0 0;">
        <h1 style="color: #fff; margin: 0; font-size: 20px;">◈ OnboardIQ — Teachers Fund</h1>
      </div>
      <div style="background: #fff; padding: 32px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
        <p style="font-size: 16px; color: #1a2533;">Dear <strong>${name}</strong>,</p>
        <p style="color: #555; line-height: 1.6;">
          Welcome to Teachers Fund! Your onboarding portal account has been created.
          Please use the credentials below to log in and begin your onboarding journey.
        </p>
        <div style="background: #f4f6f8; border-radius: 8px; padding: 20px; margin: 24px 0;">
          <p style="margin: 0 0 8px; font-size: 13px; color: #888;">YOUR LOGIN CREDENTIALS</p>
          <p style="margin: 0 0 6px; color: #1a2533;"><strong>Portal:</strong> <a href="${CLIENT_URL}">${CLIENT_URL}</a></p>
          <p style="margin: 0 0 6px; color: #1a2533;"><strong>Email:</strong> ${to}</p>
          <p style="margin: 0 0 6px; color: #1a2533;"><strong>Temporary Password:</strong> <code style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">${tempPassword}</code></p>
          <p style="margin: 0; color: #1a2533;"><strong>Department:</strong> ${dept}</p>
        </div>
        <div style="background: #fff8e1; border-left: 4px solid #d68910; padding: 14px 16px; border-radius: 0 8px 8px 0; margin-bottom: 24px;">
          <p style="margin: 0; font-size: 13px; color: #7d4e0f;">
            <strong>Important:</strong> You will be required to set your own password the first time you log in.
            Please do not share your credentials with anyone.
          </p>
        </div>
        <a href="${CLIENT_URL}" style="display: inline-block; background: #1a5276; color: #fff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold; font-size: 14px;">
          Log In to OnboardIQ →
        </a>
        <p style="margin-top: 32px; font-size: 12px; color: #aaa;">
          This email was sent by the Teachers Fund HR team. If you did not expect this, please contact HR immediately.
        </p>
      </div>
    </div>
  `;
  return send(to, subject, html);
}

async function sendPasswordResetEmail({ to, name, tempPassword }) {
  const subject = "OnboardIQ — Your Password Has Been Reset";
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #1a2533; padding: 24px 32px; border-radius: 8px 8px 0 0;">
        <h1 style="color: #fff; margin: 0; font-size: 20px;">◈ OnboardIQ — Teachers Fund</h1>
      </div>
      <div style="background: #fff; padding: 32px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
        <p style="font-size: 16px; color: #1a2533;">Dear <strong>${name}</strong>,</p>
        <p style="color: #555; line-height: 1.6;">
          Your OnboardIQ account password has been reset by the system administrator.
          Please use the temporary password below to log in.
        </p>
        <div style="background: #f4f6f8; border-radius: 8px; padding: 20px; margin: 24px 0;">
          <p style="margin: 0 0 8px; font-size: 13px; color: #888;">YOUR TEMPORARY PASSWORD</p>
          <p style="margin: 0; font-size: 20px; font-weight: bold; color: #1a5276; letter-spacing: 2px;">
            <code style="background: #e2e8f0; padding: 4px 10px; border-radius: 4px;">${tempPassword}</code>
          </p>
        </div>
        <div style="background: #fff8e1; border-left: 4px solid #d68910; padding: 14px 16px; border-radius: 0 8px 8px 0; margin-bottom: 24px;">
          <p style="margin: 0; font-size: 13px; color: #7d4e0f;">
            <strong>Action required:</strong> You will be prompted to set your own new password immediately after logging in.
          </p>
        </div>
        <a href="${CLIENT_URL}" style="display: inline-block; background: #1a5276; color: #fff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold; font-size: 14px;">
          Log In Now →
        </a>
        <p style="margin-top: 32px; font-size: 12px; color: #aaa;">
          If you did not request this reset, please contact the IT department immediately at sysadmin@teachersfund.com
        </p>
      </div>
    </div>
  `;
  return send(to, subject, html);
}

async function sendCertificateEmail({ to, name, dept, issueDate }) {
  const subject = "Congratulations — Your Onboarding Certificate";
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #1a2533; padding: 24px 32px; border-radius: 8px 8px 0 0;">
        <h1 style="color: #fff; margin: 0; font-size: 20px;">◈ OnboardIQ — Teachers Fund</h1>
      </div>
      <div style="background: #fff; padding: 32px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
        <p style="font-size: 16px; color: #1a2533;">Dear <strong>${name}</strong>,</p>
        <p style="color: #555; line-height: 1.6;">
          Congratulations on successfully completing your onboarding at Teachers Fund!
          You have completed all required policy readings, module quizzes, and department training.
        </p>
        <div style="border: 3px solid #1a5276; border-radius: 12px; padding: 32px; text-align: center; margin: 24px 0;">
          <p style="font-size: 11px; font-weight: bold; letter-spacing: 3px; color: #888; margin: 0 0 16px;">CERTIFICATE OF COMPLETION</p>
          <p style="font-size: 15px; color: #555; margin: 0 0 8px;">This certifies that</p>
          <h2 style="font-size: 28px; color: #1a5276; font-family: Georgia, serif; margin: 0 0 8px;">${name}</h2>
          <p style="font-size: 14px; color: #555; margin: 0 0 4px;">has successfully completed the</p>
          <p style="font-size: 16px; font-weight: bold; color: #1a2533; margin: 0 0 4px;">New Employee Onboarding Programme</p>
          <p style="font-size: 14px; color: #555; margin: 0 0 16px;">including Company Policies and <strong>${dept}</strong> Department Training</p>
          <p style="font-size: 12px; color: #888; border-top: 1px dashed #ddd; padding-top: 16px; margin: 0;">Issued: ${issueDate}</p>
        </div>
        <p style="color: #555; font-size: 14px; line-height: 1.6;">
          Your certificate has been recorded in the HR system. Welcome to the Teachers Fund family!
        </p>
        <p style="margin-top: 32px; font-size: 12px; color: #aaa;">
          Teachers Fund — Onboarding Portal
        </p>
      </div>
    </div>
  `;
  return send(to, subject, html);
}

async function send(to, subject, html) {
  try {
    await transporter.sendMail({ from: FROM, to, subject, html });
    return { success: true };
  } catch (err) {
    console.error("Email send error:", err.message);
    return { success: false, error: err.message };
  }
}



async function sendReminderEmail({ to, name, daysElapsed, policiesDone, deptDone, dept }) {
  const subject = `OnboardIQ Reminder — Your Onboarding is Incomplete`;
  const pendingItems = [];
  if (!policiesDone) pendingItems.push("Company Policies (read all policies and pass quizzes)");
  if (!deptDone) pendingItems.push(`${dept} Department Training (complete all modules and pass quizzes)`);

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
      <div style="background:#1a2533;padding:24px 32px;border-radius:8px 8px 0 0;">
        <h1 style="color:#fff;margin:0;font-size:20px;">◈ OnboardIQ — Teachers Fund</h1>
      </div>
      <div style="background:#fff;padding:32px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 8px 8px;">
        <p style="font-size:16px;color:#1a2533;">Dear <strong>${name}</strong>,</p>
        <p style="color:#555;line-height:1.6;">
          This is a friendly reminder that your onboarding on the Teachers Fund portal is still incomplete.
          You started <strong>${daysElapsed} day${daysElapsed !== 1 ? "s" : ""} ago</strong> and the following items are still pending:
        </p>
        <ul style="color:#555;line-height:2;">
          ${pendingItems.map(item => `<li>${item}</li>`).join("")}
        </ul>
        <div style="background:#fff8e1;border-left:4px solid #d68910;padding:14px 16px;border-radius:0 8px 8px 0;margin:20px 0;">
          <p style="margin:0;font-size:13px;color:#7d4e0f;">
            Please log in and complete your onboarding as soon as possible.
            If you need any help, contact your HR team.
          </p>
        </div>
        <a href="${CLIENT_URL}" style="display:inline-block;background:#1a5276;color:#fff;text-decoration:none;padding:12px 28px;border-radius:6px;font-weight:bold;font-size:14px;">
          Continue Onboarding →
        </a>
        <p style="margin-top:32px;font-size:12px;color:#aaa;">Teachers Fund — Onboarding Portal. This is an automated reminder.</p>
      </div>
    </div>`;
  return send(to, subject, html);
}

module.exports = { sendWelcomeEmail, sendPasswordResetEmail, sendCertificateEmail, sendReminderEmail };