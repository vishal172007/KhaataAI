import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { employer, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const handleLogout = () => { logout(); navigate("/login"); };

  const link = (to, label) => (
    <Link
      to={to}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        location.pathname === to
          ? "bg-indigo-700 text-white"
          : "text-indigo-100 hover:bg-indigo-600"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <nav className="bg-indigo-800 shadow">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-14">
        <div className="flex items-center gap-1">
          <span className="text-white font-bold text-lg mr-4">KhaataAI</span>
          {link("/", "Dashboard")}
          {link("/employees", "Employees")}
          {link("/payroll", "Payroll")}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-indigo-200 text-sm hidden sm:block">{employer?.businessName}</span>
          <button
            onClick={handleLogout}
            className="text-sm text-indigo-100 hover:text-white border border-indigo-500 px-3 py-1 rounded-md hover:border-white transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
