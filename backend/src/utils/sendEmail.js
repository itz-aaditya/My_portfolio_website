import nodemailer from "nodemailer";

let transporterPromise = null;

const buildTransporter = async () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
    return {
      transporter: nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT) || 587,
        secure: Number(SMTP_PORT) === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      }),
      isEthereal: false,
    };
  }

  if (process.env.NODE_ENV === "production") {
    // No fallback in production — fail loudly rather than silently faking delivery.
    return null;
  }

  // Dev fallback: a disposable Ethereal inbox, so the contact-form -> email
  // flow is testable end-to-end without needing real SMTP credentials.
  const testAccount = await nodemailer.createTestAccount();
  console.warn("[email] SMTP not configured — using a disposable Ethereal test inbox for dev");
  return {
    transporter: nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass },
    }),
    isEthereal: true,
  };
};

const getTransporter = () => {
  if (!transporterPromise) transporterPromise = buildTransporter();
  return transporterPromise;
};

// Sends an email, or logs + skips it when nothing is configured in production.
const sendEmail = async ({ to, subject, html, text }) => {
  const ctx = await getTransporter();

  if (!ctx) {
    console.warn(`[email] No SMTP configured — skipped email to ${to}: "${subject}"`);
    return { sent: false };
  }

  const from = process.env.SMTP_FROM || '"my-cms-portfolio" <no-reply@my-cms-portfolio.local>';
  const info = await ctx.transporter.sendMail({ from, to, subject, html, text });

  if (ctx.isEthereal) {
    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log(`[email] Preview URL: ${previewUrl}`);
    return { sent: true, messageId: info.messageId, previewUrl };
  }

  return { sent: true, messageId: info.messageId };
};

export default sendEmail;
