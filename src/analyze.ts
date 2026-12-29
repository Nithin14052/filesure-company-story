import { normalize, parse, metrics, fy, str, num, type Event } from "./model";
export const statuses = [
  "Requires verification",
  "Missing information",
  "Resolved automatically",
];
export function analyze(text: string) {
  const data = parse(text),
    all = data.rows.map(normalize);
  const issues: { status: string; title: string; records: Event[] }[] = [];
  const flag = (s: number, title: string, records: Event[] = []) =>
    issues.push({ status: statuses[s], title, records });
  if (!data.company)
    flag(1, "Company name unavailable. Showing a generic label.");
  if (!all.length)
    flag(1, "No filings supplied. No performance can be inferred.");
  const ids = new Map<string, Event[]>(),
    events: Event[] = [];
  const mixed = all.filter((e) => e.day && e.day !== e.r.filed);
  if (mixed.length)
    flag(2, "Converted day-first dates to ISO for sorting.", mixed);
  for (const e of all) {
    if (!e.id) flag(1, "No filing ID. Treated as independent.", [e]);
    const key = e.id || " " + e.i;
    if (!ids.has(key)) ids.set(key, []);
    ids.get(key)!.push(e);
  }
  for (const list of ids.values()) {
    const e = list[0];
    if (list.length > 1) {
      const keys = list.map((a) =>
        JSON.stringify(
          Object.keys(a.r)
            .sort()
            .map((k) => [k, k === "filed" && a.day ? a.day : a.r[k]]),
        ),
      );
      if (new Set(keys).size > 1) {
        flag(
          0,
          "Conflicting ID. All versions excluded to avoid arbitrary selection.",
          list,
        );
        continue;
      }
      flag(
        2,
        "Equivalent duplicate. Counted once after comparing dates and fields.",
        list,
      );
    }
    if (!e.day)
      flag(
        0,
        "Invalid or missing date. Listed separately without inferring chronology.",
        [e],
      );
    if (e.group === "Other")
      flag(0, "Unknown form. Preserved without interpretation.", [e]);
    if (e.group === "Financial" && !e.year)
      flag(
        1,
        "Reporting year unavailable or invalid. Excluded from annual figures.",
        [e],
      );
    const r = e.r;
    if (e.form === "Accounts" && (e.profit == null || e.revenue == null))
      flag(
        num(r.profit) == null || num(r.revenue) == null ? 1 : 0,
        "Missing figure or unsupported unit. Unusable amounts left blank.",
        [e],
      );
    if (
      (e.group === "Leadership" && !str(r.name)) ||
      (e.group === "Borrowing" &&
        (!str(r.lender) || num(r.amount_inr) == null)) ||
      (e.form === "Incorporation" &&
        (num(r.capital_inr) == null || !Array.isArray(r.directors))) ||
      (e.form === "Share allotment" &&
        (num(r.shares) == null || num(r.raised_inr) == null)) ||
      (e.form === "Annual return" && num(r.shareholders) == null)
    )
      flag(
        1,
        "Incomplete event details. Only supplied fields can be interpreted.",
        [e],
      );
    events.push(e);
  }
  events.sort((a, b) => (a.day || "z").localeCompare(b.day || "z"));
  const accounts = events.filter((e) => e.form === "Accounts" && e.year);
  const units = accounts.filter((e) => e.revenue != null || e.profit != null);
  if (new Set(units.map((e) => e.r.unit)).size > 1)
    flag(
      2,
      "Mixed reporting units converted to INR before comparisons.",
      units,
    );
  const loans = new Map<string, Event>();
  for (const e of events)
    if (
      e.day &&
      e.group === "Borrowing" &&
      str(e.r.lender) &&
      num(e.r.amount_inr) != null
    ) {
      const k = JSON.stringify([e.r.lender, e.r.amount_inr]);
      if (e.form === "Loan repaid") loans.set(k, e);
      else if (loans.has(k) && loans.get(k)!.day < e.day)
        flag(
          0,
          "Repayment filed before registration for the same lender and amount. Without a loan ID these may be separate loans. No balance inferred.",
          [loans.get(k)!, e],
        );
    }
  const byYear = new Map<number, Event[]>();
  for (const e of accounts) {
    if (!byYear.has(e.year)) byYear.set(e.year, []);
    byYear.get(e.year)!.push(e);
  }
  const years = events
    .filter((e) => e.group === "Financial" && e.year)
    .map((e) => e.year)
    .sort((a, b) => a - b);
  const rows = [];
  let prev: Event | undefined;
  for (let y = years[0]; y <= years[years.length - 1]; y++) {
    const list = byYear.get(y) || [],
      rev = list.filter((e) => e.revised);
    let e: Event | undefined = list[0];
    if (!list.length)
      flag(
        1,
        "FY " +
          fy(y) +
          " accounts absent from this file. Chart gap retained and adjacent growth unavailable.",
      );
    if (list.length > 1) {
      e = rev.at(-1);
      if (!e || list.some((a) => !a.day || (a !== e && a.day >= e!.day))) {
        e = undefined;
        flag(
          0,
          "Ambiguous accounts. No unique latest revision, so figures withheld.",
          list,
        );
      } else
        flag(
          2,
          "Latest revised accounts used (" +
            e.id +
            "). Earlier figures retained for comparison.",
          list,
        );
    }
    const m = metrics(e, prev);
    const alert = m.growth != null && (m.growth >= 100 || m.growth <= -75);
    if (alert && prev && e)
      flag(
        0,
        "FY " +
          fy(y) +
          " revenue doubled or fell at least 75%. Check scale and units. Filed values retained.",
        [prev, e],
      );
    if (e && ((m.revenue ?? 0) < 0 || Math.abs(m.margin ?? 0) > 100))
      flag(
        0,
        "Negative revenue or margin magnitude above 100%. Filed amounts retained.",
        [e],
      );
    if (
      e &&
      prev &&
      m.margin != null &&
      metrics(prev).margin != null &&
      Math.abs(m.margin - metrics(prev).margin!) >= 20
    )
      flag(
        0,
        "Profit margin moved at least 20 percentage points. Confirm profit and revenue. Both retained.",
        [prev, e],
      );
    rows.push({
      year: y,
      label: fy(y),
      e,
      alert,
      state: !list.length
        ? "Missing"
        : !e
          ? "Unresolved"
          : e.revised
            ? "Revised"
            : "Filed",
      ...m,
    });
    prev = e;
  }
  return { ...data, events, issues, rows };
}
export type Report = ReturnType<typeof analyze>;
