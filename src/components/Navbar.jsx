import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router-dom";
import { removeUser } from "../features/users/userSlice";

const API_URL = "http://localhost:3000";

const navItems = [
  { name: "Discover", path: "/" },
  { name: "Profile", path: "/profile" },
];

const FlameIcon = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2c.5 3-1.5 4.8-3 6.5C7.5 10.2 6 12 6 14.5A6 6 0 0 0 12 21a6 6 0 0 0 6-6.5c0-2-1-3.6-2-4.8-.3 1.2-1 2-1.8 2.3.4-3.2-.6-6.6-2.2-8z" />
  </svg>
);

const Navbar = () => {
  const user = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const profileRef = useRef(null);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const closeAll = () => {
    setProfileOpen(false);
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${API_URL}/logout`, {}, { withCredentials: true });
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      dispatch(removeUser());
      closeAll();
      navigate("/login");
    }
  };

  const desktopLinkClass = ({ isActive }) =>
    `relative px-4 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? "text-[#FD267A] after:absolute after:left-4 after:right-4 after:-bottom-[22px] after:h-[3px] after:rounded-full after:bg-gradient-to-r after:from-[#FD267A] after:to-[#FF6036]"
        : "text-gray-500 hover:text-gray-900"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `block px-4 py-3 rounded-xl text-base font-semibold ${
      isActive ? "bg-[#FD267A]/10 text-[#FD267A]" : "text-gray-700 hover:bg-gray-50"
    }`;

  const gradientBtn =
    "inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#FD267A] to-[#FF6036] text-white text-sm font-bold shadow-md shadow-[#FD267A]/30 hover:shadow-lg hover:shadow-[#FD267A]/40 hover:brightness-105 active:scale-95 transition-all";

  return (
    <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-gray-100">
      <nav className="max-w-7xl mx-auto px-5 lg:px-10 h-[68px] flex items-center justify-between">
        {/* Logo */}
        <NavLink to="/" onClick={closeAll} className="flex items-center gap-1.5 group" aria-label="devTinder home">
          <FlameIcon className="w-8 h-8 text-[#FD267A] group-hover:scale-110 transition-transform" />
          <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-[#FD267A] to-[#FF6036] bg-clip-text text-transparent">
            devTinder
          </span>
        </NavLink>

        {/* Desktop navigation */}
        {user && (
          <div className="hidden md:flex items-center gap-2">
            {navItems.map((item) => (
              <NavLink key={item.path} to={item.path} end={item.path === "/"} className={desktopLinkClass}>
                {item.name}
              </NavLink>
            ))}
          </div>
        )}

        {/* Right section */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="relative" ref={profileRef}>
              {/* Welcome + avatar (opens dropdown) */}
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                className="flex items-center gap-3 py-1 pl-4 pr-1.5 rounded-full border border-gray-200 hover:border-[#FD267A]/40 hover:shadow-sm transition-all"
              >
                <span className="hidden sm:block text-sm text-gray-500">
                  Welcome,{" "}
                  <span className="font-bold text-gray-900">
                    {user.firstName || "there"}
                  </span>
                </span>

                <span className="p-[2px] rounded-full bg-gradient-to-br from-[#FD267A] to-[#FF6036]">
                  <span className="flex w-9 h-9 rounded-full overflow-hidden bg-white items-center justify-center text-[#FD267A] font-bold border-2 border-white">
                    {user.profilePicture ? (
                      <img src={user.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      user.firstName?.[0]?.toUpperCase() || "U"
                    )}
                  </span>
                </span>
              </button>

              {/* Dropdown */}
              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-3 w-60 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 origin-top-right"
                >
                  <div className="px-4 py-3 border-b border-gray-100 mb-1">
                    <p className="text-sm font-bold text-gray-900 truncate">
                      {user.firstName} {user.lastName}
                    </p>
                    {user.emailId && (
                      <p className="text-xs text-gray-400 truncate">{user.emailId}</p>
                    )}
                  </div>

                  <button
                    role="menuitem"
                    onClick={() => {
                      navigate("/profile");
                      closeAll();
                    }}
                    className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-[#FD267A]/10 hover:text-[#FD267A] transition-colors"
                  >
                    My Profile
                  </button>

                  <button
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-[#FD267A]/10 hover:text-[#FD267A] transition-colors"
                  >
                    Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <NavLink to="/login" className={`${gradientBtn} px-7 py-2.5`}>
              Log In
            </NavLink>
          )}

          {/* Mobile menu button (logged-in users only) */}
          {user && (
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-50"
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileOpen}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-6 h-6">
                {mobileOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          )}
        </div>
      </nav>

      {/* Mobile navigation */}
      {user && mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-5 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={closeAll}
              className={mobileLinkClass}
            >
              {item.name}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
};

export default Navbar;