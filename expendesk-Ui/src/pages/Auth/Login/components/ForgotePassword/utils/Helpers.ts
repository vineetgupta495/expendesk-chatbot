// ─── Email masking ────────────────────────────────────────────────────────────
export const maskEmail = (email: string) => {
  const [local, domain] = email.split("@");
  if (!domain || local.length < 3) return email;
  return `${local[0]}${"•".repeat(Math.min(local.length - 2, 5))}${local[local.length - 1]}@${domain}`;
};

// ─── Password strength ────────────────────────────────────────────────────────
export const getStrength = (pw: string) => {
  if (!pw) return { score: 0, label: "", color: "transparent" };
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  const map: [number, string, string][] = [
    [1, "Too weak", "#ef5350"],
    [2, "Weak", "#ffa726"],
    [3, "Fair", "#ffee58"],
    [4, "Strong", "#66bb6a"],
    [5, "Very strong", "#26a69a"],
  ];
  const [, label, color] = map.find(([t]) => s <= t) ?? map[4];
  return { score: s, label, color };
};

export const OTP_LENGTH = 6;