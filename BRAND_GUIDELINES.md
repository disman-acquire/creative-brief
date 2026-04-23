# Filling in client brand guidelines

This file lives at the repo root so it's easy to find when you're ready.
All brand guidelines are stored in one file: `lib/clients.ts`.

## The file

`lib/clients.ts` has one `CLIENTS` array with five entries — one per client:

```ts
export const CLIENTS: readonly ClientConfig[] = [
  { name: "Betly WV",           guidelines: "" },
  { name: "Free to Play",       guidelines: "" },
  { name: "Ember NJ",           guidelines: "" },
  { name: "Legendz Casino",     guidelines: "" },
  { name: "Bet Desert Diamond", guidelines: "" },
] as const;
```

To fill in a client, replace its `""` with the guidelines text (backticks let
you do multi-line content):

```ts
{
  name: "Betly WV",
  guidelines: `
### Voice
Energetic, direct, slightly irreverent.

### Mandatory
- "Must be 21+" disclaimer on every ad
- Responsible gambling URL in footer

### Do not
- Cartoonish violence
- Cash imagery in hand-to-hand shots
  `.trim(),
},
```

Markdown works (headers, bullets, bold, inline code). The extracted text gets
passed to Claude as context on both the review and final-brief steps.

## What to include (what Claude actually uses)

Focus on what a design/video team needs to execute the work:

- **Voice / tone** — how the brand talks
- **Do's and don'ts** — visual + copy
- **Mandatory claims or disclaimers** — anything required by legal or the
  client (e.g. "21+", "Gambling Problem? Call 1-800-…")
- **Approved/forbidden imagery, themes, or language**
- **Platform-specific rules** — e.g. what Meta won't let you show
- **Color or typography directives** relevant to ads (not the full brand book)

Skip brand history, internal process, and mission-statement fluff.

## To add or remove a client

Just edit the `CLIENTS` array. Add a new object with `name` and `guidelines`,
or delete an entry. Order in the file = order in the dropdown.

## How changes go live

1. Edit `lib/clients.ts`
2. Commit & push to GitHub (or upload the edited file via the GitHub web UI)
3. Vercel auto-deploys — typically live in ~90 seconds
4. Refresh the app; the dropdown and presets reflect the new content

No database, no redeploy-wait beyond Vercel's build. One file is the source
of truth.

## Per-brief overrides still work

Even with a preset loaded, a media buyer can:
- Edit the guidelines textarea for this specific brief (doesn't change the
  saved preset)
- Upload a PDF/DOCX/TXT file to override entirely (the extracted text
  replaces the preset for that brief only)
- Clear the upload to revert back to the saved preset
