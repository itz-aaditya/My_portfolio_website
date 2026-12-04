import asyncHandler from "../utils/asyncHandler.js";
import Contact from "../models/Contact.js";
import sendEmail from "../utils/sendEmail.js";
import { escapeHtml } from "../utils/html.js";

// POST /api/contact — public. Notifies the admin inbox but never lets an
// email failure fail the submission itself.
export const createContact = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  if (!name || !email || !message) {
    res.status(400);
    throw new Error("name, email and message are required");
  }

  const contact = await Contact.create({
    name,
    email,
    phone: phone || "",
    subject: subject || "",
    message,
  });

  const notifyTo = process.env.ADMIN_NOTIFY_EMAIL;
  if (notifyTo) {
    // Every field is public, untrusted input — escape it all before it goes
    // into HTML so a visitor can't inject markup or links into the admin inbox.
    const safe = {
      name: escapeHtml(contact.name),
      email: escapeHtml(contact.email),
      phone: escapeHtml(contact.phone || "-"),
      subject: escapeHtml(contact.subject || "-"),
      message: escapeHtml(contact.message).replace(/\r?\n/g, "<br>"),
    };
    // Header value: collapse any line breaks so the subject stays one line.
    const subjectLine = String(contact.subject || "").replace(/[\r\n]+/g, " ").slice(0, 150);

    try {
      await sendEmail({
        to: notifyTo,
        subject: `New contact form submission${subjectLine ? `: ${subjectLine}` : ""}`,
        html: `
          <h2>New contact submission</h2>
          <p><strong>Name:</strong> ${safe.name}</p>
          <p><strong>Email:</strong> ${safe.email}</p>
          <p><strong>Phone:</strong> ${safe.phone}</p>
          <p><strong>Subject:</strong> ${safe.subject}</p>
          <p><strong>Message:</strong></p>
          <p>${safe.message}</p>
        `,
        text: [
          `Name: ${contact.name}`,
          `Email: ${contact.email}`,
          `Phone: ${contact.phone || "-"}`,
          `Subject: ${contact.subject || "-"}`,
          "",
          contact.message,
        ].join("\n"),
      });
    } catch (err) {
      console.error("[contact] notification email failed:", err.message);
    }
  }

  res.status(201).json({ success: true, contact });
});

// GET /api/contact — permission: contacts. Optional ?isRead=true|false filter.
export const listContacts = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.isRead !== undefined) {
    filter.isRead = req.query.isRead === "true";
  }

  const contacts = await Contact.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: contacts.length, contacts });
});

// PATCH /api/contact/:id/read — permission: contacts
export const markContactRead = asyncHandler(async (req, res) => {
  const contact = await Contact.findById(req.params.id);
  if (!contact) {
    res.status(404);
    throw new Error("Contact submission not found");
  }

  contact.isRead = req.body?.isRead !== undefined ? Boolean(req.body.isRead) : true;
  await contact.save();

  res.status(200).json({ success: true, contact });
});

// DELETE /api/contact/:id — permission: contacts
export const deleteContact = asyncHandler(async (req, res) => {
  const contact = await Contact.findById(req.params.id);
  if (!contact) {
    res.status(404);
    throw new Error("Contact submission not found");
  }

  await contact.deleteOne();
  res.status(200).json({ success: true, message: "Contact submission deleted" });
});
