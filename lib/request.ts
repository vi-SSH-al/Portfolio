export const refuse = (status: number, message: string) => Response.json({ error: message }, { status });

/** Stops other websites from using these endpoints through a visitor's browser. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // scripts such as evals/run.ts; still rate limited
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export const addressOf = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
