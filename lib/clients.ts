// ─────────────────────────────────────────────────────────────────────────────
// Client roster + brand guidelines.
//
// To add or remove a client:  edit the CLIENTS array below, commit, push. Vercel
// auto-deploys on push (~90s).
//
// To update a client's brand guidelines:  paste the content into the
// `guidelines` field below. Markdown works (headers, bullets, bold). Keep it
// focused on what the design/video team needs: tone, do's/don'ts, mandatory
// claims/disclaimers, approved imagery, etc. Anything you'd want Claude to
// know when writing or reviewing a brief for this client.
// ─────────────────────────────────────────────────────────────────────────────

export interface ClientConfig {
  name: string;
  guidelines: string;
}

export const CLIENTS: readonly ClientConfig[] = [
  {
    name: "Betly WV",
    guidelines: "",
  },
  {
    name: "Free to Play",
    guidelines: "",
  },
  {
    name: "Ember NJ",
    guidelines: "",
  },
  {
    name: "Legendz Casino",
    guidelines: "",
  },
  {
    name: "Bet Desert Diamond",
    guidelines: "",
  },
] as const;

export function getClientGuidelines(name: string | undefined | null): string {
  if (!name) return "";
  return CLIENTS.find((c) => c.name === name)?.guidelines ?? "";
}
