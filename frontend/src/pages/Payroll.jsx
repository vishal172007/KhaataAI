import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { initPayrollApi, getPayrollApi, updateLogApi, finalisePayrollApi } from "../api/payroll.api";
import { useAuth } from "../context/AuthContext";
import AttendanceCard from "../components/AttendanceCard";
import { calculateSalary } from "../utils/calcEngine";
import toast from "react-hot-toast";

const MONTHS = ["", "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];

export default function Payroll() {
  const { employer } = useAuth();
  const qc = useQueryClient();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year,  setYear]  = useState(now.getFullYear());
  const workingDays = employer?.workingDays || 26;

  const payrollKey = ["payroll", month, year];

  const { data, isLoading, refetch } = useQuery({
    queryKey: payrollKey,
    queryFn: () => getPayrollApi(month, year).then((r) => r.data),
    retry: false,
    enabled: false, // only fetch when user clicks Load
  });

  const initMut = useMutation({
    mutationFn: () => initPayrollApi({ month, year }),
    onSuccess: () => { toast.success("Payroll period loaded"); refetch(); },
    onError: (e) => toast.error(e.response?.data?.message || "Error"),
  });

  const updateLogMut = useMutation({
    mutationFn: ({ logId, data }) => updateLogApi(logId, data),
    onSuccess: () => qc.invalidateQueries(payrollKey),
    onError: (e) => toast.error(e.response?.data?.message || "Error saving"),
  });

  const finaliseMut = useMutation({
    mutationFn: () => finalisePayrollApi(data?.payPeriod?._id),
    onSuccess: () => { toast.success("Payroll finalised! 🎉"); refetch(); },
    onError: (e) => toast.error(e.response?.data?.message || "Error"),
  });

  const payPeriod  = data?.payPeriod;
  const logs       = data?.logs || [];
  const isFinalised = payPeriod?.status === "finalised";

  const totalNetPay = logs.reduce((sum, log) => {
    const emp = log.employeeId;
    if (!emp) return sum;
    const { netPay } = calculateSalary(emp, log, workingDays);
    return sum + netPay;
  }, 0);

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 mb-6">Payroll</h2>

      {/* Month / year selector */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Month</label>
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {MONTHS.slice(1).map((m, i) => (
              <option key={i + 1} value={i + 1}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Year</label>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {[2024, 2025, 2026].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => initMut.mutate()}
          disabled={initMut.isPending}
          className="bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm hover:bg-indigo-800 disabled:opacity-60"
        >
          {initMut.isPending ? "Loading..." : `Load ${MONTHS[month]} ${year}`}
        </button>
      </div>

      {isLoading && <p className="text-gray-400 text-sm">Loading...</p>}

      {payPeriod && (
        <>
          {/* Status banner */}
          <div className={`flex items-center justify-between rounded-xl px-5 py-3 mb-5 ${
            isFinalised ? "bg-green-50 border border-green-200" : "bg-amber-50 border border-amber-200"
          }`}>
            <div>
              <p className="font-semibold text-sm">
                {MONTHS[month]} {year} — {isFinalised ? "✅ Finalised" : "📝 Draft"}
              </p>
              {isFinalised && payPeriod.finalisedAt && (
                <p className="text-xs text-gray-500 mt-0.5">
                  Finalised on {new Date(payPeriod.finalisedAt).toLocaleDateString("en-IN")}
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Total payout</p>
              <p className="text-lg font-bold text-indigo-800">
                ₹{totalNetPay.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          {/* Attendance cards */}
          {logs.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">
              No employees found. Add employees first.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {logs.map((log) => (
                log.employeeId && (
                  <AttendanceCard
                    key={log._id}
                    log={log}
                    workingDays={workingDays}
                    isFinalised={isFinalised}
                    onUpdate={(logId, updates) =>
                      updateLogMut.mutateAsync({ logId, data: updates })
                    }
                  />
                )
              ))}
            </div>
          )}

          {/* Finalise button */}
          {!isFinalised && logs.length > 0 && (
            <div className="flex justify-end">
              <button
                onClick={() => {
                  if (window.confirm("Finalise payroll? This will lock all values.")) {
                    finaliseMut.mutate();
                  }
                }}
                disabled={finaliseMut.isPending}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm disabled:opacity-60"
              >
                {finaliseMut.isPending ? "Finalising..." : "Finalise Payroll 🔒"}
              </button>
            </div>
          )}
        </>
      )}

      {!payPeriod && !isLoading && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">💰</p>
          <p>Select a month and click Load to start payroll</p>
        </div>
      )}
    </div>
  );
}
