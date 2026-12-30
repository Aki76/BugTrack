import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  BarChart,
  Bar,
} from "recharts";
import { severityLevels } from "../../../shared/constants.js";
import { bugStatuses } from "../../../shared/workflow.js";
import { shortDate } from "../utils/display.js";

const tooltipStyle = {
  backgroundColor: "var(--surface)",
  color: "var(--text)",
  borderColor: "var(--border)",
  borderRadius: 8,
};

export function TrendChart({ bugs }) {
  const [days, setDays] = useState(14);
  const data = [];
  for (let offset = days - 1; offset >= 0; offset--) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const reports = bugs.filter(
      (bug) => new Date(bug.createdAt).toDateString() === date.toDateString(),
    );
    data.push({ date: shortDate(date), Bugs: reports.length });
  }
  return (
    <section className="card">
      <div className="heading">
        <h2>Bugs reported</h2>
        <select
          aria-label="Time period"
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
        >
          {[7, 14, 30].map((n) => (
            <option key={n} value={n}>
              Last {n} days
            </option>
          ))}
        </select>
      </div>
      <ResponsiveContainer width="100%" height={212}>
        <AreaChart
          data={data}
          margin={{ top: 12, right: 28, left: -13, bottom: 6 }}
        >
          <defs>
            <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7560ff" stopOpacity=".26" />
              <stop offset="100%" stopColor="#7560ff" stopOpacity=".015" />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            strokeDasharray="4 4"
            stroke="var(--line)"
          />
          <XAxis
            stroke="var(--muted)"
            dataKey="date"
            tickMargin={10}
            minTickGap={20}
          />
          <YAxis stroke="var(--muted)" allowDecimals={false} />
          <Tooltip
            contentStyle={tooltipStyle}
            itemStyle={{ color: "var(--text)" }}
            cursor={{ fill: "var(--hover)", stroke: "var(--border)" }}
          />
          <Area
            type="monotone"
            dataKey="Bugs"
            stroke="var(--chart)"
            strokeWidth={3}
            fill="url(#shade)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </section>
  );
}

export function SeverityChart({ bugs }) {
  const colors = ["#ef5064", "#ff9349", "#f7c447", "#40b9a0"];
  const counts = severityLevels.map((name, index) => ({
    name,
    value: bugs.filter((bug) => bug.severity === name).length,
    fill: colors[index],
  }));
  return (
    <section className="card">
      <div className="heading">
        <h2>Bugs by severity</h2>
      </div>
      <div className="donut">
        <div className="relative">
          <PieChart width={172} height={180}>
            <Pie
              data={counts}
              stroke="var(--surface)"
              dataKey="value"
              innerRadius={58}
              outerRadius={80}
              startAngle={90}
              endAngle={-270}
              paddingAngle={2}
              cornerRadius={3}
              isAnimationActive={false}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              itemStyle={{ color: "var(--text)" }}
              cursor={{ fill: "var(--hover)", stroke: "var(--border)" }}
            />
          </PieChart>
          <div className="center">
            <strong>{bugs.length}</strong>Total bugs
          </div>
        </div>
        <div className="grow">
          {counts.map((item) => (
            <div className="legend" key={item.name}>
              <i style={{ background: item.fill }} />
              {item.name}
              <b>{item.value}</b>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StatusChart({ bugs, projectCount }) {
  return (
    <section className="card">
      <div className="heading">
        <h2>Bug status · {projectCount} projects</h2>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart
          data={bugStatuses.map((name) => ({
            name,
            Bugs: bugs.filter((bug) => bug.status === name).length,
          }))}
        >
          <XAxis stroke="var(--muted)" dataKey="name" />
          <YAxis stroke="var(--muted)" />
          <Tooltip
            contentStyle={tooltipStyle}
            itemStyle={{ color: "var(--text)" }}
            cursor={{ fill: "var(--hover)", stroke: "var(--border)" }}
          />
          <Bar dataKey="Bugs" fill="var(--chart)" radius={5} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}
