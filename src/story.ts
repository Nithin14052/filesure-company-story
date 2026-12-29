import { str, num, type Event } from "./model";
import type { Report } from "./analyze";
export function money(v: unknown) {
  const n = num(v);
  if (n == null) return "—";
  const k = Math.abs(n) >= 1e7 ? 1e7 : Math.abs(n) >= 1e5 ? 1e5 : 1;
  return (
    (n < 0 ? "−" : "") +
    "₹" +
    (Math.abs(n) / k).toLocaleString("en-IN", {
      maximumFractionDigits: k === 1 ? 2 : 3,
    }) +
    (k === 1 ? "" : k === 1e5 ? " lakh" : " cr")
  );
}
export const pct = (n: number | null) =>
  n == null
    ? "—"
    : n.toLocaleString("en-IN", { maximumFractionDigits: 2 }) + "%";
export const when = (d: string) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "Date unavailable";
export function detail(e: Event) {
  const r = e.r;
  switch (e.form) {
    case "Accounts":
      return "Revenue " + money(e.revenue) + " · Profit " + money(e.profit);
    case "Annual return":
      return (num(r.shareholders) ?? "—") + " shareholders";
    case "Incorporation":
      return (
        money(r.capital_inr) +
        " capital · " +
        (Array.isArray(r.directors) ? r.directors.map(str).join(", ") : "")
      );
    case "Share allotment":
      return (
        (num(r.shares)?.toLocaleString("en-IN") ?? "—") +
        " shares · " +
        money(r.raised_inr) +
        " raised"
      );
    default:
      return e.group === "Borrowing"
        ? str(r.lender) + " · " + money(r.amount_inr)
        : str(r.name);
  }
}
export function story({ events, rows, issues }: Report) {
  const start = events.find((e) => e.form === "Incorporation");
  const sales = rows.filter((r) => r.revenue != null);
  const last = sales.at(-1);
  const parts: string[] = [];
  if (start && Array.isArray(start.r.directors) && start.r.directors.length)
    parts.push(
      "Founding directors included " +
        start.r.directors.map(str).filter(Boolean).join(" and ") +
        ".",
    );
  if (last && sales.length > 1)
    parts.push(
      "Revenue went from " +
        money(sales[0].revenue) +
        " in FY " +
        sales[0].label +
        " to " +
        money(last.revenue) +
        " in FY " +
        last.label +
        ".",
    );
  const losses = rows.filter((r) => (r.profit ?? 0) < 0);
  if (losses.length) {
    const next = rows.find(
      (r) => r.year > losses.at(-1)!.year && (r.profit ?? 0) > 0,
    );
    parts.push(
      "Losses were reported in " +
        losses
          .slice(-3)
          .map((r) => "FY " + r.label)
          .join(", ") +
        "." +
        (next
          ? " After the latest loss, the next reported profit was " +
            money(next.profit) +
            " in FY " +
            next.label +
            "."
          : ""),
    );
  }
  for (const e of events
    .filter((e) => e.group === "Leadership" || e.form === "Share allotment")
    .slice(-3)) {
    const t = e.day ? " in " + e.day.slice(0, 4) : "";
    if (e.group === "Leadership" && str(e.r.name))
      parts.push(
        str(e.r.name) +
          (e.form === "Director left" ? " left" : " joined") +
          " the board" +
          t +
          ".",
      );
    if (num(e.r.raised_inr) != null)
      parts.push("A share allotment raised " + money(e.r.raised_inr) + t + ".");
  }
  if (rows.some((r) => r.state === "Missing"))
    parts.push("The accounts have gaps.");
  if (issues.some((i) => i.title.startsWith("Repayment")))
    parts.push("Loan dates need checking.");
  return parts.join(" ") || "See available filing details below.";
}
