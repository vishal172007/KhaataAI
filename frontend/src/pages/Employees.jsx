import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getEmployeesApi, createEmployeeApi, updateEmployeeApi, deleteEmployeeApi } from "../api/employee.api";
import toast from "react-hot-toast";

const EMPTY_FORM = {
  name: "", phone: "", basicPay: "", hra: "", allowances: "",
  bankAccount: "", ifsc: "", pan: "",
  pfEnrolled: true, esiEnrolled: true, otMultiplier: 1.5, leavesPerYear: 12,
};

export default function Employees() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(EMPTY_FORM);

  const { data: employees = [], isLoading } = useQuery({
    queryKey: ["employees"],
    queryFn: () => getEmployeesApi().then((r) => r.data),
  });

  const refresh = () => qc.invalidateQueries(["employees"]);

  const createMut = useMutation({
    mutationFn: createEmployeeApi,
    onSuccess: () => { toast.success("Employee added"); refresh(); resetForm(); },
    onError: (e) => toast.error(e.response?.data?.message || "Error adding employee"),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => updateEmployeeApi(id, data),
    onSuccess: () => { toast.success("Employee updated"); refresh(); resetForm(); },
    onError: (e) => toast.error(e.response?.data?.message || "Error updating employee"),
  });

  const deleteMut = useMutation({
    mutationFn: deleteEmployeeApi,
    onSuccess: () => { toast.success("Employee removed"); refresh(); },
    onError: (e) => toast.error(e.response?.data?.message || "Error"),
  });

  const resetForm = () => { setForm(EMPTY_FORM); setEditing(null); setShowForm(false); };

  const handleEdit = (emp) => {
    setForm({ ...emp, basicPay: emp.basicPay, hra: emp.hra, allowances: emp.allowances });
    setEditing(emp._id);
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form, basicPay: Number(form.basicPay), hra: Number(form.hra), allowances: Number(form.allowances) };
    editing ? updateMut.mutate({ id: editing, data: payload }) : createMut.mutate(payload);
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">Employees</h2>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="bg-indigo-700 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-800"
        >
          + Add employee
        </button>
      </div>

      {/* Employee form */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <h3 className="font-semibold text-gray-700 mb-4">{editing ? "Edit employee" : "New employee"}</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <Field label="Full name *"      value={form.name}        onChange={(v) => set("name", v)}        placeholder="Ramesh Kumar" required />
              <Field label="Phone"            value={form.phone}       onChange={(v) => set("phone", v)}       placeholder="9876543210" type="tel" />
              <Field label="Basic pay (₹) *"  value={form.basicPay}    onChange={(v) => set("basicPay", v)}    placeholder="15000" type="number" required />
              <Field label="HRA (₹)"          value={form.hra}         onChange={(v) => set("hra", v)}         placeholder="5000" type="number" />
              <Field label="Other allowances" value={form.allowances}  onChange={(v) => set("allowances", v)} placeholder="2000" type="number" />
              <Field label="OT multiplier"    value={form.otMultiplier} onChange={(v) => set("otMultiplier", v)} placeholder="1.5" type="number" step="0.5" />
              <Field label="Bank account"     value={form.bankAccount} onChange={(v) => set("bankAccount", v)} placeholder="Account number" />
              <Field label="IFSC"             value={form.ifsc}        onChange={(v) => set("ifsc", v)}        placeholder="SBIN0001234" />
              <Field label="PAN"              value={form.pan}         onChange={(v) => set("pan", v)}         placeholder="ABCDE1234F" />
            </div>
            <div className="flex gap-6 mb-4">
              <Toggle label="PF enrolled"  checked={form.pfEnrolled}  onChange={(v) => set("pfEnrolled", v)} />
              <Toggle label="ESI enrolled" checked={form.esiEnrolled} onChange={(v) => set("esiEnrolled", v)} />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm hover:bg-indigo-800">
                {editing ? "Update" : "Add employee"}
              </button>
              <button type="button" onClick={resetForm} className="text-gray-500 px-5 py-2 rounded-lg text-sm border hover:bg-gray-50">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Employee list */}
      {isLoading ? (
        <p className="text-gray-400 text-sm">Loading...</p>
      ) : employees.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center">
          <p className="text-gray-400 mb-3">No employees yet</p>
          <button onClick={() => setShowForm(true)} className="text-indigo-700 text-sm font-medium hover:underline">
            Add your first employee →
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow divide-y">
          {employees.map((emp) => (
            <div key={emp._id} className="flex items-center justify-between px-5 py-4">
              <div>
                <p className="font-semibold text-gray-800">{emp.name}</p>
                <p className="text-sm text-gray-500">
                  Basic: ₹{emp.basicPay.toLocaleString("en-IN")}
                  {emp.hra > 0 && ` + HRA ₹${emp.hra.toLocaleString("en-IN")}`}
                  {emp.phone && ` · ${emp.phone}`}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(emp)} className="text-xs text-indigo-600 border border-indigo-200 px-3 py-1 rounded-lg hover:bg-indigo-50">
                  Edit
                </button>
                <button
                  onClick={() => { if (window.confirm(`Remove ${emp.name}?`)) deleteMut.mutate(emp._id); }}
                  className="text-xs text-red-500 border border-red-200 px-3 py-1 rounded-lg hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, type = "text", placeholder, required, step }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <input
        type={type}
        step={step}
        value={value}
        placeholder={placeholder}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <div
        onClick={() => onChange(!checked)}
        className={`w-10 h-5 rounded-full transition-colors ${checked ? "bg-indigo-600" : "bg-gray-300"} relative`}
      >
        <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? "translate-x-5" : ""}`} />
      </div>
      <span className="text-sm text-gray-700">{label}</span>
    </label>
  );
}
