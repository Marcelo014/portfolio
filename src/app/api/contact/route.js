import { Resend } from "resend";

const LIMITS = { name: 100, email: 254, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const bad = (error) => Response.json({ error }, { status: 400 });

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return bad("Invalid request");
  }
  if (!body || typeof body !== "object") return bad("Invalid request");

  // Honeypot: the hidden "website" field is never filled by people. If a bot fills
  // it, answer with a normal-looking success and send nothing.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return Response.json({ success: true });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || !email || !message) return bad("Please fill in every field.");
  if (name.length > LIMITS.name) return bad("Name is too long.");
  if (email.length > LIMITS.email || !EMAIL_RE.test(email)) return bad("Please enter a valid email address.");
  if (message.length > LIMITS.message) return bad(`Message is too long (max ${LIMITS.message} characters).`);

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set");
    return Response.json({ error: "Email service is not configured" }, { status: 500 });
  }

  const resend = new Resend(apiKey);
  try {
    // Resend reports API failures in `error` rather than throwing.
    const { error } = await resend.emails.send({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to: "mfrv214@gmail.com",
      subject: `New message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nMessage: ${message}`,
    });
    if (error) {
      console.error("Resend error:", error);
      return Response.json({ error: "Failed to send email" }, { status: 500 });
    }
    return Response.json({ success: true });
  } catch (error) {
    console.error("Resend request failed:", error);
    return Response.json({ error: "Failed to send email" }, { status: 500 });
  }
}
