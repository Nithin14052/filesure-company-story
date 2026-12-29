export type Raw = Record<string, unknown>;
export const str = (x: unknown) => (typeof x === "string" ? x.trim() : "");
export const num = (x: unknown) =>
  typeof x === "number" && Number.isFinite(x) ? x : null;
export function date(x: unknown) {
  const s = str(x).replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, "$3-$2-$1");
  return /^\d{4}-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().startsWith(s)
    ? s
    : "";
}
export const fy = (y: number) => y + "-" + String(y + 1).slice(-2);
export function inr(x: unknown, u: unknown) {
  const k = new Map([
    ["rupees", 1],
    ["lakhs", 1e5],
    ["crores", 1e7],
  ]).get(str(u).toLowerCase());
  return k && num(x) != null
    ? num(Math.round(Number(x) * k * 100) / 100)
    : null;
}
export const groups = new Map(
  Object.entries({
    Incorporation: "Ownership",
    "Share allotment": "Ownership",
    Accounts: "Financial",
    "Annual return": "Financial",
    "Loan registered": "Borrowing",
    "Loan repaid": "Borrowing",
    "Director joined": "Leadership",
    "Director left": "Leadership",
  }),
);
export function parse(text: string) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw Error("Empty or invalid JSON. Choose a filings file.");
  }
  if (!Array.isArray(data?.filings))
    throw Error("Expected an object with a filings array.");
  return {
    company: str(data.company),
    note: str(data.note),
    rows: data.filings as unknown[],
  };
}
export function normalize(raw: unknown, i: number) {
  const r: Raw =
    raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Raw) : {};
  const y = Number(str(r.financial_year).slice(0, 4));
  const form = str(r.form);
  return {
    raw,
    r,
    i,
    id: str(r.id),
    form,
    group: groups.get(form) || "Other",
    day: date(r.filed),
    year: y >= 1000 && y <= 9998 && fy(y) === r.financial_year ? y : 0,
    revised: /^revised$/i.test(str(r.note)),
    revenue: inr(r.revenue, r.unit),
    profit: inr(r.profit, r.unit),
  };
}
export type Event = ReturnType<typeof normalize>;
export function metrics(e?: Event, p?: Event) {
  const revenue = e?.revenue ?? null,
    profit = e?.profit ?? null;
  return {
    revenue,
    profit,
    margin: revenue && profit != null ? num((100 * profit) / revenue) : null,
    growth:
      revenue != null && p?.revenue && p.revenue > 0
        ? num(100 * (revenue / p.revenue - 1))
        : null,
  };
}
