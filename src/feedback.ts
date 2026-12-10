/**
 * Feedback channel (FEEDBACK SPEC 1.0.0, rules F1–F4).
 *
 * Pure module — no Joplin import — so the URL builders, the diagnostics block
 * and the panel projection stay unit-testable. The renderer in `index.ts` renders
 * exactly the projection this module returns; that is what the gate asserts.
 *
 * Red line (asserted negatively in tests/feedback.test.ts): the artifacts NEVER
 * carry an API key, a custom endpoint, block text, the graph name or a full
 * URL. Only the host name, the DualTran version and the platform leave the app,
 * into a pre-filled GitHub form or an email draft the user can edit or delete.
 */

export const FEEDBACK_EMAIL = "seigwen@gmail.com";
export const FEEDBACK_REPO = "seigwen/dualtran-joplin";
export const FEEDBACK_HOST = "Joplin";

const MAX_URL_LENGTH = 1800;

export interface FeedbackInfo {
  /** Plugin version, e.g. "0.1.7". */
  version: string;
  /** Host application version when the host exposes one. */
  hostVersion?: string;
  /** Human-readable platform, e.g. "Linux x86_64". */
  platform: string;
}

function clamp(value: string, max: number): string {
  const text = String(value ?? "");
  return text.length > max ? text.slice(0, max) : text;
}

/** The diagnostics block the user sees in the form / email body. */
export function formatDiagnostics(info: FeedbackInfo): string {
  const host = info.hostVersion ? `${FEEDBACK_HOST} ${info.hostVersion}` : FEEDBACK_HOST;
  return [
    "### What happened",
    "<!-- Describe the problem here -->",
    "",
    "### Diagnostics",
    `- Host: ${clamp(host, 120)}`,
    `- DualTran: ${clamp(info.version, 40)}`,
    `- Platform: ${clamp(info.platform, 120)}`,
  ].join("\n");
}

function fitUrl(url: string): string {
  if (url.length <= MAX_URL_LENGTH) return url;
  const marker = "%0A%0A### Diagnostics";
  const cut = url.lastIndexOf(marker);
  return cut > 0 ? url.slice(0, cut) : url.slice(0, MAX_URL_LENGTH);
}

/** Pre-filled GitHub issue form for this host's repository. */
export function buildIssueUrl(info: FeedbackInfo): string {
  const title = `[${FEEDBACK_HOST}] Bug report`;
  const body = formatDiagnostics(info);
  const url =
    `https://github.com/${FEEDBACK_REPO}/issues/new` +
    `?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  return fitUrl(url);
}

/** No-GitHub-account fallback: a pre-filled email draft. */
export function buildMailtoUrl(info: FeedbackInfo): string {
  const subject = `[DualTran for ${FEEDBACK_HOST} ${info.version}] Feedback`;
  const body = formatDiagnostics(info);
  const url = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return fitUrl(url);
}

export interface FeedbackButton {
  /** Visible text: a localized label for GitHub, the address itself for email. */
  text: string;
  url: string;
}

export interface FeedbackEntry {
  name: string;
  desc: string;
  buttons: FeedbackButton[];
}

/**
 * The panel section the renderer draws. Called by `index.ts` with the live
 * translator, and by the gate with the shipped en catalogue.
 */
export function feedbackEntries(
  t: (key: string) => string,
  info: FeedbackInfo
): FeedbackEntry[] {
  return [
    {
      name: t("btnFeedback"),
      desc: t("feedbackIntro"),
      buttons: [
        { text: t("btnFeedback"), url: buildIssueUrl(info) },
        { text: FEEDBACK_EMAIL, url: buildMailtoUrl(info) },
      ],
    },
  ];
}
