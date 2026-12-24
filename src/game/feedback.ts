/** Comes from .env.local, which Git ignores, so the address is never in the repository. Without it there is no feedback button. */
export const FEEDBACK_TO: string = import.meta.env.VITE_FEEDBACK_EMAIL ?? '';
export const VERSION: string = import.meta.env.VITE_VERSION;

export interface Feedback {
  /** 1 to 5 stars, 0 = not rated */
  rating: number;
  message: string;
  name: string;
  email: string;
}
/** What is still wrong, or null when it can be sent. */
export function problem(f: Feedback): string | null {
  if (!f.message.trim() && !f.rating) return 'Please write something or choose some stars.';
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return 'Please check your email address.';
  return null;
}
/** A link that opens the player's own mail app with everything filled in. */
export function mailLink(to: string, f: Feedback, version: string) {
  const lines = [
    f.message.trim(),
    '',
    f.rating ? `Rating: ${f.rating} of 5` : '',
    f.name.trim() ? `Name: ${f.name.trim()}` : '',
    f.email.trim() ? `Email: ${f.email.trim()}` : '',
    `Game version: ${version}`,
  ].filter((l, i) => l || i === 1);
  return `mailto:${to}?subject=${encodeURIComponent(`Wily Wilds feedback${f.rating ? ` (${f.rating} of 5)` : ''}`)}&body=${encodeURIComponent(lines.join('\r\n').trim())}`;
}
