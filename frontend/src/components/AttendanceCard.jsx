import { useState, useEffect } from "react";
import { calculateSalary } from "../utils/calcEngine";

const MONTHS = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function AttendanceCard({ log, onUpdate, workingDays = 26, isFinalised }) {
  const emp = log.employeeId;

  const [fields, setFields] = useState({
    daysPresent: log.daysPresent ?? 26,
    paidLeave:   log.paidLeave  ?? 0,
    unpaidDays:  log.unpaidDays ?? 0,
    otHours:     log.otHours    ?? 0,
    bonus:       log.bonus      ?? 0,
    advance:     log.advance    ?? 0,
  });

  const [saving, setSaving] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);

  // Sync if parent log changes
  useEffect(() => {
    setFields({
      daysPresent: log.daysPresent ?? 26,
      paidLeave:   log.paidLeave  ?? 0,
      unpaidDays:  log.unpaidDays ?? 0,
      otHours:     log.otHours    ?? 0,
      bonus:       log.bonus      ?? 0,
      advance:     log.advance    ?? 0,
    });
  }, [log]);

  const calc = calculateSalary(emp, fields, workingDays);

  const handleBlur = async (field, value) => {
    if (isFinalised) return;
    if (Number(value) === Number(log[field])) return; // no change
    setSaving(true);
    await onUpdate(log._id, { [field]: Number(value) });
    setSaving(false);
  };

  const set = (k, v) => setFields((f) => ({ ...f, [k]: v }));

  return (
    <div className={`bg-white border rounded-xl p-5 shadow-sm ${isFinalised ? "opacity-80" : ""}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="font-semibold text-gray-800">{emp?.name}</p>
          <p className="text-xs text-gray-400">
            Basic ₹{emp?.basicPay?.toLocaleString("en-IN")}
            {emp?.hra > 0 && ` + HRA ₹${emp.hra.toLocaleString("en-IN")}`}
          </p>
        </div>
        {saving && <span className="text-xs text-indigo-400 animate-pulse">Saving…</span>}
      </div>

      {/* Input grid */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <NumField label="Days present" value={fields.daysPresent} max={workingDays}
          onChange={(v) => set("daysPresent", v)}
          onBlur={(v) => handleBlur("daysPresent", v)} disabled={isFinalised} />
        <NumField label="Paid leave" value={fields.paidLeave} max={workingDays}
          onChange={(v) => set("paidLeave", v)}
          onBlur={(v) => handleBlur("paidLeave", v)} disabled={isFinalised} />
        <NumField label="OT hours" value={fields.otHours}
          onChange={(v) => set("otHours", v)}
          onBlur={(v) => handleBlur("otHours", v)} disabled={isFinalised} />
        <NumField label="Bonus (₹)" value={fields.bonus}
          onChange={(v) => set("bonus", v)}
          onBlur={(v) => handleBlur("bonus", v)} disabled={isFinalised} />
        <NumField label="Advance (₹)" value={fields.advance}
          onChange={(v) => set("advance", v)}
          onBlur={(v) => handleBlur("advance", v)} disabled={isFinalised} />
      </div>

      {/* Net pay + breakdown */}
      <div
        className="flex items-center justify-between bg-indigo-50 rounded-lg px-4 py-3 cursor-pointer hover:bg-indigo-100 transition-colors"
        onClick={() => setShowBreakdown((v) => !v)}
      >
        <span className="text-sm font-medium text-indigo-700">Net Pay</span>
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-indigo-800">
            ₹{calc.netPay.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </span>
          <span className="text-indigo-400 text-xs">{showBreakdown ? "▲" : "▼"}</span>
        </div>
      </div>

      {showBreakdown && (
        <div className="mt-3 text-sm space-y-1 px-1">
          <Row label="Earned gross"   value={calc.earnedGross}   />
          {calc.otPay > 0    && <Row label="OT pay"        value={calc.otPay}       />}
          {calc.bonus > 0    && <Row label="Bonus"          value={calc.bonus}       />}
          {calc.employeePF > 0  && <Row label="PF deduction"  value={-calc.employeePF} neg />}
          {calc.employeeESI > 0 && <Row label="ESI deduction" value={-calc.employeeESI} neg />}
          {calc.advance > 0  && <Row label="Advance"        value={-calc.advance}    neg />}
          <div className="border-t pt-1 mt-1 flex justify-between font-semibold text-gray-800">
            <span>Net pay</span>
            <span>₹{calc.netPay.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function NumField({ label, value, onChange, onBlur, max, disabled }) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1">{label}</label>
      <input
        type="number"
        min={0}
        max={max}
        step="0.5"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onBlur={(e) => onBlur && onBlur(e.target.value)}
        className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm text-center font-medium focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:bg-gray-50 disabled:text-gray-400"
      />
    </div>
  );
}

function Row({ label, value, neg }) {
  return (
    <div className="flex justify-between text-gray-600">
      <span>{label}</span>
      <span className={neg ? "text-red-500" : "text-gray-800"}>
        {neg ? "-" : ""}₹{Math.abs(value).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
      </span>
    </div>
  );
}
