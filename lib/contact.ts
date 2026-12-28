export const MAX_NAME = 100;
export const MAX_EMAIL = 200;
export const MAX_MESSAGE = 4000;

export const isEmail = (value: string) => /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(value);

export type Contact = { name: string; email: string; message: string };

/** `company_site` is a field people never see. Only bots fill it in. */
export function parseContact(body: unknown): { contact: Contact } | { bot: true } | { error: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  const text = (key: string) => (typeof b[key] === "string" ? b[key].trim() : "");
  if (text("company_site")) return { bot: true };
  // The name ends up in the subject line, so it has to stay on one line.
  const name = text("name").replace(/\s+/g, " ");
  const email = text("email");
  const message = text("message");
  if (!name || name.length > MAX_NAME) return { error: "Please add your name." };
  if (email.length > MAX_EMAIL || !isEmail(email)) return { error: "Please check your email address." };
  if (!message) return { error: "Please write a message." };
  if (message.length > MAX_MESSAGE) return { error: `Please keep the message under ${MAX_MESSAGE} characters.` };
  return { contact: { name, email, message } };
}
