import { Link, useLocation, useNavigate } from "react-router-dom";
import { Link2, LogOut, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-lg font-bold text-white tracking-tight shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center">
            <Link2 className="w-4 h-4 stroke-[2.5]" />
          </span>
          Shorty
        </Link>

        {/* Center Pill Navigation */}
        <nav className="hidden md:flex items-center gap-1 bg-[#141416] border border-zinc-800 rounded-full p-1">
          <Link
            to="/"
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${
              isActive("/")
                ? "bg-white text-black"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Shorten
          </Link>
          {user && (
            <Link
              to="/dashboard"
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5 ${
                isActive("/dashboard")
                  ? "bg-white text-black"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Overview
              <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-[#8B7EFF] text-white font-semibold">
                Live
              </span>
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="w-9 h-9 rounded-full bg-[#141416] border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition"
                title="Search links"
              >
                <Search className="w-4 h-4" />
              </Link>

              <div className="flex items-center gap-2.5 bg-[#141416] border border-zinc-800 rounded-full pl-1.5 pr-3 py-1">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#8B7EFF] to-[#C6F668] flex items-center justify-center text-xs font-bold text-black uppercase">
                  {user.name?.charAt(0) || "U"}
                </div>
                <div className="hidden sm:block leading-tight">
                  <p className="text-xs font-medium text-white">{user.name}</p>
                  <p className="text-[10px] text-zinc-400">{user.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="ml-1 text-zinc-400 hover:text-red-400 transition cursor-pointer"
                  title="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-1.5 rounded-full text-xs font-medium text-zinc-300 hover:text-white bg-[#141416] border border-zinc-800 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-1.5 rounded-full text-xs font-semibold text-black bg-white hover:bg-zinc-200 transition"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
