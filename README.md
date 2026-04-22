# Creative Brief Builder

Internal tool for Acquire media buyers. Turns messy brief inputs into clean,
formatted briefs the design/video team can actually execute against. Claude
reviews the draft first, asks for any missing details, then generates the final
brief in our internal template.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS + `@tailwindcss/typography`
- Anthropic SDK — model `claude-sonnet-4-5-20250929`
- No auth, no database (internal link only, client-side state)

## Local setup

```bash
cp .env.local.example .env.local
# add your ANTHROPIC_API_KEY to .env.local

npm install
npm run dev
```

Open http://localhost:3000.

## Flow

1. **Draft** — fill out the form (4 required fields, rest optional).
   Optionally upload brand guidelines (PDF, DOCX, TXT, MD) — Claude extracts
   the ad-relevant content and includes it as context.
2. **Review** — Claude flags 0–6 ambiguities as follow-up questions. You can
   answer them, skip individually, or skip all. If brand guidelines are
   attached, Claude also flags conflicts (missing mandatory claims, tone
   mismatches, forbidden visuals).
3. **Final Brief** — Claude formats everything into the internal template.
   Copy as markdown or plain text. Toggle **EN / ES** at the top of the card
   to get a Spanish-translated version (translated on demand, cached in the
   browser so flipping back and forth is instant).

If Claude finds nothing to clarify in step 2, the flow jumps straight to the
generated brief.

## Brand guidelines upload

- PDFs are sent to Claude as a document block — Claude extracts the
  ad-relevant guidance (tone, do's/don'ts, mandatory claims, etc.) on upload.
- DOCX files are parsed server-side via `mammoth` (raw text extraction).
- TXT and MD files are read directly.
- The extracted text is displayed in an editable textarea so the buyer can
  trim or correct it before generating the brief.
- Max file size: 4 MB (fits Vercel's 4.5 MB function request limit with
  headroom). State is per-session (client-side) — re-upload per brief.
  Per-client persistence is in the roadmap.

## Deploy (Vercel)

Easiest path, no GitHub required:

```bash
npx vercel              # walks you through login + first deploy
npx vercel env add ANTHROPIC_API_KEY production
npx vercel --prod       # redeploy so the env var takes effect
```

That's it — you'll get a `*.vercel.app` URL to share.

If you'd rather auto-deploy on `git push`, push the repo to GitHub, import it
at [vercel.com/new](https://vercel.com/new), and add `ANTHROPIC_API_KEY` in
project **Settings → Environment Variables**.

**Vercel limits to know:**
- Function request body capped at 4.5 MB on all plans — matches the 4 MB
  upload cap with a little headroom.
- Hobby plan functions time out at 10 seconds. PDF extraction can take
  10–20s on large brand books; if it times out, upload a DOCX/TXT version or
  upgrade to Pro (60s default, `maxDuration = 60` is already set on
  `/api/extract`).

## File layout

```
app/
  page.tsx              — main flow orchestration
  layout.tsx            — shell + global styles
  globals.css           — Tailwind layers + component classes
  api/
    review/route.ts     — POST: one-shot clarification pass
    generate/route.ts   — POST: formatted brief generation
    extract/route.ts    — POST: brand guidelines file → extracted text
    translate/route.ts  — POST: translate final brief to Spanish
components/
  BriefForm.tsx             — step 1
  BrandGuidelinesUpload.tsx — file upload + extracted-text editor
  ClarificationStep.tsx     — step 2
  BriefOutput.tsx           — step 3
  ProgressBar.tsx
lib/
  anthropic.ts          — shared SDK client
  prompts.ts            — system prompts + input formatter
  types.ts              — shared TS types
```

## Future roadmap

Not built in v1 — on the list:

- **Asana integration** — "Send to Asana" button creates a task from the brief
  (placeholder is wired in `BriefOutput.tsx`).
- **Slack integration** — post generated briefs to `#creative-requests`.
- **Brief history / saved drafts** — persist past briefs per buyer.
- **Per-client templates** — Betly WV, Ember NJ, Desert Diamond each have
  slightly different requirements; templatize.
- **Persistent brand guidelines** — upload once per client, store in a KV
  store, auto-attach based on the client dropdown.
- **Quality tracking** — log how often clarifications are needed per buyer,
  surface trends over time.

## Notes

- If `/api/review` returns malformed JSON, the UI quietly falls through to
  generation rather than blocking the buyer.
- Errors from Claude show a `Retry` button at the top of the page.
- No PII is logged. Console logs only contain Claude status + parse errors.
