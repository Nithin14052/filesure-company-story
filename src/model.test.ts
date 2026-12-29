import { test, expect } from "vitest";
import { date, inr, metrics } from "./model";
import { analyze } from "./analyze";
import source from "../public/filings.json?raw";
const run = (...filings: unknown[]) =>
  analyze(JSON.stringify({ company: "Test", filings }));
const a = {
  id: "a",
  form: "Accounts",
  filed: "2022-10-10",
  financial_year: "2021-22",
  unit: "lakhs",
  profit: -1,
  revenue: 10,
};
const b = { ...a, id: "b", filed: "2022-10-11", note: "Revised" };
test("dates", () => {
  expect(date("29/02/2024")).toBe("2024-02-29");
  expect(date("2023-02-29")).toBe("");
});
test("units", () => {
  expect(["rupees", "lakhs", "crores", "USD"].map((u) => inr(2, u))).toEqual([
    2,
    200000,
    20000000,
    null,
  ]);
  expect(inr(null, "lakhs")).toBeNull();
});
test("duplicates", () =>
  expect(run(a, { ...a, filed: "10/10/2022" }).events).toHaveLength(1));
test("conflicts", () =>
  expect(run(a, { ...a, profit: 5 }).events).toHaveLength(0));
test("revision and sorting", () => {
  const d = run({ ...b, id: "c", filed: "2022-12-01" }, b, a);
  expect(d.events.map((e) => e.id)).toEqual(["a", "b", "c"]);
  expect(d.rows[0].e?.id).toBe("c");
});
test("tie", () => expect(run(b, { ...b, id: "c" }).rows[0].e).toBeUndefined());
test("gaps", () => {
  const d = run(a, { ...b, financial_year: "2023-24" });
  expect(d.rows[1].revenue).toBeNull();
  expect(d.rows[2].growth).toBeNull();
});
test("metrics", () => {
  expect(run(a).rows[0].margin).toBe(-10);
  expect(run({ ...a, revenue: 0 }).rows[0].margin).toBeNull();
  expect(metrics().profit).toBeNull();
});
test("source", () => {
  const d = analyze(source);
  expect(d.events).toHaveLength(18);
  expect(d.rows.at(-1)).toMatchObject({
    revenue: 112460000,
    profit: 10230000,
    alert: true,
  });
  expect(d.rows.at(-1)?.growth).toBeCloseTo(12521.77, 1);
  expect(d.issues.some((x) => x.title.startsWith("Repayment"))).toBe(true);
});
test("empty", () => {
  for (const x of ["", "null", "{}", "{"]) expect(() => analyze(x)).toThrow();
  expect(run().rows).toEqual([]);
  expect(run(null).issues.length).toBeGreaterThan(0);
});
