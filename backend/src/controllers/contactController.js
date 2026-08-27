import asyncHandler from "../utils/asyncHandler.js";
import Contact from "../models/Contact.js";
import sendEmail from "../utils/sendEmail.js";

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
    try {
      await sendEmail({
        to: notifyTo,
        subject: `New contact form submission${subject ? `: ${subject}` : ""}`,
        html: `
          <h2>New contact submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Phone:</strong> ${phone || "-"}</p>
          <p><strong>Subject:</strong> ${subject || "-"}</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
        `,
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
