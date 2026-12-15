import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getEmployeesApi } from "../api/employee.api";
import { getHistoryApi } from "../api/payroll.api";

const MONTHS = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Dashboard() {
  const { employer } = useAuth();

  const { data: employees = [] } = useQuery({
    queryKey: ["employees"],
    queryFn: () => getEmployeesApi().then((r) => r.data),
  });

  const { data: history = [] } = useQuery({
    queryKey: ["payroll-history"],
    queryFn: () => getHistoryApi().then((r) => r.data),
  });

  const now = new Date();

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 mb-1">
        Welcome, {employer?.businessName}
      </h2>
      <p className="text-gray-500 text-sm mb-6">
        {now.toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
      </p>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        <StatCard label="Total Employees" value={employees.length} color="indigo" />
        <StatCard label="Payrolls Run" value={history.length} color="green" />
        <StatCard
          label="Last Payroll"
          value={history[0] ? `${MONTHS[history[0].month]} ${history[0].year}` : "—"}
          color="amber"
        />
      </div>

      {/* Quick actions */}
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Quick actions</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <ActionCard
          to="/payroll"
          title="Run this month's payroll"
          desc="Calculate salaries, send payslips"
          emoji="💰"
          color="indigo"
        />
        <ActionCard
          to="/employees"
          title="Manage employees"
          desc="Add, edit or remove team members"
          emoji="👥"
          color="green"
        />
      </div>

      {/* Payroll history */}
      {history.length > 0 && (
        <>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Recent payrolls</h3>
          <div className="bg-white rounded-xl shadow divide-y">
            {history.slice(0, 5).map((p) => (
              <div key={p._id} className="flex items-center justify-between px-5 py-3">
                <span className="text-sm font-medium text-gray-800">
                  {MONTHS[p.month]} {p.year}
                </span>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                  p.status === "finalised"
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}>
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, color }) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-700",
    green:  "bg-green-50 text-green-700",
    amber:  "bg-amber-50 text-amber-700",
  };
  return (
    <div className={`rounded-xl p-4 ${colors[color]}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm mt-1 opacity-80">{label}</p>
    </div>
  );
}

function ActionCard({ to, title, desc, emoji, color }) {
  const colors = {
    indigo: "hover:border-indigo-400 hover:bg-indigo-50",
    green:  "hover:border-green-400 hover:bg-green-50",
  };
  return (
    <Link
      to={to}
      className={`flex items-start gap-4 p-5 bg-white border-2 border-gray-100 rounded-xl transition-colors ${colors[color]}`}
    >
      <span className="text-3xl">{emoji}</span>
      <div>
        <p className="font-semibold text-gray-800">{title}</p>
        <p className="text-sm text-gray-500 mt-0.5">{desc}</p>
      </div>
    </Link>
  );
}
