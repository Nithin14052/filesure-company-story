import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  Building2,
  Users,
  Landmark,
  ChartColumn,
  TriangleAlert,
  Table2,
  FileText,
  Upload,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { analyze, statuses, type Report } from "./analyze";
import { fy, type Event } from "./model";
import { story, detail, pct, money, when } from "./story";
import "./style.css";

function Evidence({ items }: { items: Event[] }) {
  return (
    <pre tabIndex={0}>
      {items.map((e) => JSON.stringify(e.raw, null, 2)).join("\n")}
    </pre>
  );
}
function Performance({ rows }: { rows: Report["rows"] }) {
  const [metric, set] = useState<"revenue" | "profit" | "margin">("revenue");
  const [table, toggle] = useState(false);
  const format = metric === "margin" ? pct : money;
  return (
    <section id="performance">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <h2>Financial performance</h2>
        <button aria-pressed={table} onClick={() => toggle(!table)}>
          {table ? <ChartColumn /> : <Table2 />}
          {table ? "Chart" : "Table"}
        </button>
      </div>
      {!rows.length ? (
        <p>No dated financial years available.</p>
      ) : table ? (
        <div className="overflow-auto" tabIndex={0}>
          <table>
            <caption>Amounts in INR · — unavailable</caption>
            <thead>
              <tr>
                {[
                  "FY",
                  "Revenue",
                  "Profit",
                  "Margin",
                  "YoY revenue",
                  "Accounts",
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.year}>
                  <th>{r.label}</th>
                  <td>{money(r.revenue)}</td>
                  <td>{money(r.profit)}</td>
                  <td>{pct(r.margin)}</td>
                  <td>
                    {pct(r.growth)}
                    {r.alert ? " ⚠" : ""}
                  </td>
                  <td>
                    {r.state} {r.e?.id}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-1 my-4">
            {(["revenue", "profit", "margin"] as const).map((k) => (
              <button
                key={k}
                aria-pressed={metric === k}
                onClick={() => set(k)}
              >
                {k === "margin"
                  ? "Profit margin"
                  : k === "profit"
                    ? "Profit / loss"
                    : "Revenue"}
              </button>
            ))}
          </div>
          <small className="md:hidden">
            Swipe across the chart for later years
          </small>
          <div className="overflow-x-auto" tabIndex={0}>
            <div style={{ minWidth: rows.length * 76 + 78, height: 245 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={rows}
                  margin={{ top: 12, right: 4, bottom: 5, left: 0 }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#dee6ec"
                    strokeDasharray="4 4"
                  />
                  <XAxis
                    dataKey="label"
                    interval={0}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    fontSize={11}
                  />
                  <YAxis
                    width={78}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={format}
                    fontSize={11}
                  />
                  <ReferenceLine y={0} stroke="#94a3b8" />
                  <Tooltip
                    cursor={{ fill: "#eff6f6" }}
                    filterNull={false}
                    content={({ label, active }) => {
                      const r = rows.find((x) => x.label === label);
                      return active && r ? (
                        <div className="tip">
                          FY {label} · {r.state}
                          <br />
                          {metric} <b>{format(r[metric])}</b>
                          <br />
                          {r.e?.id}
                        </div>
                      ) : null;
                    }}
                  />
                  <Bar
                    dataKey={metric}
                    maxBarSize={54}
                    isAnimationActive={false}
                    shape={({ x, y, width, height, value }) =>
                      typeof value === "number" ? (
                        <rect
                          x={x}
                          width={width}
                          y={Math.min(y, y + height)}
                          height={Math.abs(height)}
                          rx={3}
                          fill={value < 0 ? "#b64550" : "#087e76"}
                        />
                      ) : (
                        <g />
                      )
                    }
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <small>
            Financial year ·{" "}
            {metric === "margin" ? "Profit as % of revenue" : "Indian rupees"} ·
            Use Table for year-by-year comparisons
          </small>
        </>
      )}
      {rows
        .filter(
          (r) =>
            r.state === "Missing" ||
            r.state === "Revised" ||
            r.state === "Unresolved" ||
            r[metric] == null,
        )
        .map((r) => (
          <small key={r.year} className="block">
            FY {r.label} · {r.state}
            {r[metric] == null ? " · No plotted value" : ""}
          </small>
        ))}
    </section>
  );
}
const icons = {
  Financial: ChartColumn,
  Ownership: Building2,
  Borrowing: Landmark,
  Leadership: Users,
  Other: FileText,
};
function Timeline({ events, rows }: Report) {
  const [group, set] = useState("All"),
    [limit, more] = useState(30);
  const list = events.filter((e) => group === "All" || e.group === group);
  return (
    <section id="timeline">
      <h2>Company timeline</h2>
      <p>Grouped by filing date. FY indicates the reporting period.</p>
      <div className="flex flex-wrap gap-1 my-4">
        {["All", ...new Set(events.map((e) => e.group))].map((g) => (
          <button
            key={g}
            aria-pressed={g === group}
            onClick={() => {
              set(g);
              more(30);
            }}
          >
            {g}
          </button>
        ))}
      </div>
      {["All", "Financial"].includes(group) &&
        rows
          .filter((r) => r.state === "Missing")
          .map((r) => (
            <aside key={r.year}>
              FY {r.label} · Accounts missing from this file
            </aside>
          ))}
      {!list.length && "No usable filings."}
      {list.slice(0, limit).map((e, i) => {
        const Icon = icons[e.group as keyof typeof icons],
          year = e.day.slice(0, 4) || "Undated";
        return (
          <div key={e.i}>
            {(!i || year !== list[i - 1].day.slice(0, 4)) && <h3>{year}</h3>}
            <details>
              <summary>
                <Icon /> {e.form || "Unknown"}{" "}
                {e.year ? " · FY " + fy(e.year) : ""}{" "}
                {e.revised ? " · Revised" : ""}
                <small className="block">
                  {when(e.day)} · {detail(e)}
                </small>
              </summary>
              <Evidence items={[e]} />
            </details>
          </div>
        );
      })}
      {limit < list.length && (
        <button onClick={() => more(limit + 30)}>Show more filings</button>
      )}
    </section>
  );
}
function Quality({ issues }: Report) {
  const [limit, set] = useState(25);
  return (
    <section id="quality">
      <h2>Data quality & methodology</h2>
      <p>
        Counts reflect findings, which can share records. Expand to see the
        source.
      </p>
      {statuses.map((s) => {
        const entries = issues.filter((i) => i.status === s);
        return (
          <div key={s}>
            <h3>
              {s} · {entries.length}
            </h3>
            {entries.slice(0, limit).map((a, i) => (
              <details key={i}>
                <summary>
                  {a.title}
                  <small className="block">
                    {a.records
                      .slice(0, 8)
                      .map((e) => e.id || "Row " + (e.i + 1))
                      .join(" · ")}
                    {a.records.length > 8 ? " …" : ""}
                  </small>
                </summary>
                {a.records.length ? (
                  <Evidence items={a.records} />
                ) : (
                  <p>No corresponding record available.</p>
                )}
              </details>
            ))}
            {entries.length > limit && (
              <button onClick={() => set(limit + 25)}>Show more</button>
            )}
          </div>
        );
      })}
      <p className="mt-6">
        One lakh = ₹1,00,000. One crore = ₹1,00,00,000. Margin divides profit by
        nonzero revenue. Growth compares consecutive years with positive prior
        revenue. Gaps span the reported FY range only. Filing dates stand in for
        event dates. Findings do not establish non-compliance.
      </p>
    </section>
  );
}
function Overview(d: Report) {
  const start = d.events.find((e) => e.form === "Incorporation"),
    last = d.rows.filter((r) => r.e).at(-1);
  const warnings = d.issues.filter((i) => i.status === statuses[0]).length;
  return (
    <>
      <div className="flex flex-wrap justify-between gap-3 items-center">
        <span className="eyebrow">Company profile</span>
        <a className="warn" href="#quality">
          <TriangleAlert /> {warnings} to verify
        </a>
      </div>
      <h1>{d.company || "Unnamed company"}</h1>
      <p>
        Incorporation filed {start ? when(start.day) : "—"} · Initial capital{" "}
        {money(start?.r.capital_inr)}
      </p>
      {d.note && <small>Source note · {d.note}</small>}
      <div className="story">
        <h2>Company story</h2>
        {story(d)}
      </div>
      {last ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 metrics">
            {["Revenue", "Profit", "Profit margin", "Revenue YoY"].map(
              (s, i) => (
                <div key={s}>
                  <small>
                    {s} · FY {last.label}
                  </small>
                  <strong
                    className={
                      [last.revenue, last.profit, last.margin, last.growth][
                        i
                      ]! < 0
                        ? "negative"
                        : i === 3 && last.alert
                          ? "amber"
                          : ""
                    }
                  >
                    {
                      [
                        money(last.revenue),
                        money(last.profit),
                        pct(last.margin),
                        pct(last.growth),
                      ][i]
                    }
                  </strong>
                </div>
              ),
            )}
          </div>
          {last.alert && (
            <aside>
              <TriangleAlert /> Check the comparison. FY{" "}
              {d.rows.at(d.rows.indexOf(last) - 1)?.label} revenue was reported
              as {money(d.rows[d.rows.indexOf(last) - 1]?.revenue)}. The growth
              rate uses the filed units.
            </aside>
          )}
        </>
      ) : (
        <aside>No usable annual accounts.</aside>
      )}
      <Performance rows={d.rows} />
      <Timeline {...d} />
      <Quality {...d} />
    </>
  );
}
function App() {
  const [request, setRequest] = useState<{ file?: File }>({});
  const [report, setReport] = useState<Report>();
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setReport(undefined);
    setError("");
    const timer = window.setTimeout(() => {
      active = false;
      controller.abort();
      setError(
        "Reading the filings timed out after 15 seconds. Check your connection or open a local JSON file.",
      );
    }, 15000);
    async function read() {
      if (request.file) return request.file.text();
      const response = await fetch(import.meta.env.BASE_URL + "filings.json", {
        signal: controller.signal,
        cache: "no-store",
      });
      if (!response.ok)
        throw new Error("filings.json returned HTTP " + response.status);
      return response.text();
    }
    read()
      .then((text) => {
        if (active) setReport(analyze(text));
      })
      .catch((reason) => {
        if (active) setError("Could not load filings. " + String(reason));
      })
      .finally(() => clearTimeout(timer));
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [request]);
  return (
    <>
      <header>
        <nav>
          <b>
            <Layers /> FileSure
          </b>
          <a href="#performance">Financials</a>
          <a href="#timeline">Timeline</a>
          <a href="#quality">Data quality</a>
          <label>
            <Upload /> Open JSON
            <input
              className="sr-only"
              type="file"
              accept=".json"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setRequest({ file: f });
                e.target.value = "";
              }}
            />
          </label>
        </nav>
      </header>
      <main>
        {error ? (
          <aside role="alert">
            {error}{" "}
            <button onClick={() => setRequest({ ...request })}>Retry</button>
            {request.file && (
              <button onClick={() => setRequest({})}>
                Load default filings
              </button>
            )}
          </aside>
        ) : report ? (
          <Overview {...report} />
        ) : (
          <p role="status">Loading FileSure company filings…</p>
        )}
      </main>
    </>
  );
}
const container = document.getElementById("root")!;
createRoot(container, {
  onUncaughtError(error) {
    console.error(error);
    const message = document.createElement("p");
    message.setAttribute("role", "alert");
    message.textContent = "FileSure couldn't display the report. ";
    const retry = document.createElement("button");
    retry.textContent = "Retry";
    retry.onclick = () => location.reload();
    message.append(retry);
    container.replaceChildren(message);
  },
}).render(<App />);
