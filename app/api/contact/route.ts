import { person } from "@/content/profile";
import { createLimiter } from "@/lib/chat";
import { parseContact } from "@/lib/contact";
import { addressOf, refuse, sameOrigin } from "@/lib/request";

const perHour = createLimiter(5, 3_600_000);
const failed = () => refuse(502, "Your message couldn’t be sent from here.");

/** Sends the contact form to Vishal's inbox through Resend. Replying to that email answers the visitor. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return refuse(403, "This form only works on the portfolio site.");
  if (!perHour(addressOf(req))) return refuse(429, "You’ve sent several messages already.");

  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > 20_000) return refuse(413, "That message is too long.");
    body = JSON.parse(raw);
  } catch {
    return refuse(400, "That message could not be read.");
  }
  const parsed = parseContact(body);
  if ("error" in parsed) return refuse(400, parsed.error);
  if ("bot" in parsed) return Response.json({ ok: true }); // don't tell a bot what gave it away

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("contact: RESEND_API_KEY is not set");
    return failed();
  }
  const { name, email, message } = parsed.contact;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Portfolio <onboarding@resend.dev>",
        to: process.env.CONTACT_TO || person.email,
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `${message}\n\nFrom: ${name}\nEmail: ${email}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return Response.json({ ok: true });
    console.error("contact: Resend refused the message", res.status, (await res.json().catch(() => null))?.name);
  } catch (e) {
    console.error("contact: Resend could not be reached", e instanceof Error ? e.name : e);
  }
  return failed();
}
