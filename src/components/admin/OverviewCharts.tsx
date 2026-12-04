"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface OverviewChartsProps {
  registrationsOverTime: Array<{ date: string; count: number }>;
  bookingsOverTime: Array<{ date: string; count: number }>;
  topServices: Array<{ name: string; count: number }>;
  statusDistribution: Array<{ name: string; value: number }>;
}

const PIE_COLORS = [
  "#0071e3",
  "#34c759",
  "#5856d6",
  "#ff9f0a",
  "#30b0c7",
  "#ff3b30",
];

export function OverviewCharts({
  registrationsOverTime,
  bookingsOverTime,
  topServices,
  statusDistribution,
}: OverviewChartsProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--text)]">
          Registrations Over Time
        </h2>
        <div className="mt-4 h-60 w-full">
          {registrationsOverTime.length === 0 ? (
            <p className="pt-20 text-center text-xs text-[var(--muted)]">
              No registrations recorded yet.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={registrationsOverTime}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#0071e3"
                  fill="#0071e3"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--text)]">
          Bookings Over Time
        </h2>
        <div className="mt-4 h-60 w-full">
          {bookingsOverTime.length === 0 ? (
            <p className="pt-20 text-center text-xs text-[var(--muted)]">
              No bookings recorded yet.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bookingsOverTime}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0071e3" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--text)]">
          Most Requested Services
        </h2>
        <div className="mt-4 h-60 w-full">
          {topServices.length === 0 ? (
            <p className="pt-20 text-center text-xs text-[var(--muted)]">
              No service requests yet.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topServices} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={130}
                  tick={{ fontSize: 10 }}
                />
                <Tooltip />
                <Bar dataKey="count" fill="#5856d6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--text)]">
          Booking Status Distribution
        </h2>
        <div className="mt-4 h-60 w-full">
          {statusDistribution.length === 0 ? (
            <p className="pt-20 text-center text-xs text-[var(--muted)]">
              No bookings yet.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {statusDistribution.map((_, index) => (
                    <Cell
                      key={index}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
