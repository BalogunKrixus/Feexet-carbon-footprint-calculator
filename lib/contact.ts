/** Turns what someone typed into one tidy phone number or email, or null when it is neither. Used by the browser and the server. */
export function tidyContact(typed: string): string | null {
  const s = typed.trim();
  if (s.includes("@")) return s.length <= 120 && /^[^\s@<>"',;=]+@[^\s@<>"',;=]+\.[a-z]{2,}$/i.test(s) ? s.toLowerCase() : null;
  const n = s.replace(/[\s().-]/g, "").replace(/^00/, "+"), home = n.match(/^(?:\+?2340?|0)([789]\d{9})$/)?.[1];
  // The spaces keep a spreadsheet from turning the number into a sum.
  if (home) return `+234 ${home.slice(0, 3)} ${home.slice(3, 6)} ${home.slice(6)}`;
  return /^\+(?!234)[1-9]\d{7,14}$/.test(n) ? `+${n.slice(1).match(/\d{1,3}/g)!.join(" ")}` : null;
}
