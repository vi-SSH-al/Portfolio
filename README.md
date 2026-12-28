# vishal-mourya-portfolio

Portfolio of Vishal Mourya, AI engineer and software engineer, with an assistant that answers questions about the work.

**Live:** https://portfolio-three-chi-51.vercel.app

## Run it

```bash
npm install
cp .env.example .env     # add GEMINI_API_KEY
npm run dev
```

Without a Gemini key the site still works: the assistant falls back to keyword lookup. The contact form needs `RESEND_API_KEY`; without it, visitors are offered a ready-written email instead.

## How the assistant works

- **One source of truth.** `content/profile.ts` renders the page and is also turned into the assistant's knowledge (`lib/knowledge.ts`), so they cannot drift apart.
- **No vector database.** The whole profile fits in one prompt. Retrieval would add latency and a way to miss the right passage, with nothing gained at this size.
- **Citations.** The model tags claims with section ids. The interface links known ids to that part of the page and drops any the model invents.
- **Voice.** "What have you built?" gets first person. "What has Vishal built?" gets third person.
- **Failure handling.** Primary model, a backup model, the primary once more, then keyword lookup. An answer that breaks midway says so instead of being silently replaced.
- **Limits.** Input size, history budget, same-origin check, and 8 questions a minute and 80 a day per address. Counters are in memory, so they apply per server instance; the hard ceiling is the quota on the API key.
- **Privacy.** Conversations are not logged by this app, and requests set `store: false`.

## Checks

```bash
npm run typecheck && npm run lint && npm test
npm run eval             # real model; needs the dev server running and a key
```

`evals/run.ts` covers grounding, invented facts, prompt injection (including inside a job description), voice, language and scope.

## Changing content

Edit `content/profile.ts`. To let the assistant answer something the page doesn't show, such as notice period or relocation, add it to `assistantFacts`. Replace the résumé at `public/Vishal_Mourya_Resume.pdf`.
