import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router-dom";
import { removeUser } from "../features/users/userSlice";
import { fetchReceivedRequests } from "../features/requests/requestsSlice";
import { API_BASE_URL } from "../config/api";

const navItems = [
  { name: "Discover", path: "/feed" },
  { name: "Requests", path: "/requests" },
  { name: "Connections", path: "/connections" },
  { name: "Profile", path: "/profile" },
];

const FlameIcon = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2c.5 3-1.5 4.8-3 6.5C7.5 10.2 6 12 6 14.5A6 6 0 0 0 12 21a6 6 0 0 0 6-6.5c0-2-1-3.6-2-4.8-.3 1.2-1 2-1.8 2.3.4-3.2-.6-6.6-2.2-8z" />
  </svg>
);

const RequestCountHeart = ({ count }) => (
  <span
    aria-label={`${count} received requests`}
    className="relative inline-flex h-7 w-7 shrink-0 items-center justify-center"
  >
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="absolute inset-0 h-full w-full text-[#FD267A]"
      aria-hidden="true"
    >
      <path d="M12 21.35 10.55 20C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09A6 6 0 0 1 16.5 3C19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.51L12 21.35Z" />
    </svg>
    <span
      className={`relative z-10 font-extrabold leading-none text-white ${
        count > 99 ? "text-[7px]" : "text-[10px]"
      }`}
    >
      {count > 99 ? "99+" : count}
    </span>
  </span>
);

const Navbar = () => {
  const user = useSelector((store) => store.user);
  const { requests, status: requestsStatus } = useSelector(
    (store) => store.requests
  );
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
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

  useEffect(() => {
    if (user && requestsStatus === "idle") {
      dispatch(fetchReceivedRequests());
    }
  }, [dispatch, requestsStatus, user]);

  const closeAll = () => {
    setProfileOpen(false);
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${API_BASE_URL}/logout`, {}, { withCredentials: true });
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
              <NavLink key={item.path} to={item.path} end={item.path === "/feed"} className={desktopLinkClass}>
                <span className="flex items-center gap-2">
                  {item.name}
                  {item.path === "/requests" && requests.length > 0 && (
                    <RequestCountHeart count={requests.length} />
                  )}
                </span>
              </NavLink>
            ))}
          </div>
        )}

        {/* Right section */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="relative" ref={profileRef}>
              {/* Account menu trigger */}
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                aria-label="Open account menu"
                className={`group flex cursor-pointer items-center gap-3 rounded-full border py-1 pl-4 pr-2 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FD267A]/20 ${
                  profileOpen
                    ? "border-[#FD267A]/40 bg-[#FD267A]/5 shadow-md"
                    : "border-gray-200 hover:border-[#FD267A]/40 hover:bg-[#FD267A]/5 hover:shadow-md"
                }`}
              >
                <span className="hidden max-w-[160px] truncate text-sm text-gray-500 sm:block">
                  Welcome,{" "}
                  <span className="font-bold text-gray-900">
                    {user.firstName || "there"}
                  </span>
                </span>

                <span className="rounded-full bg-gradient-to-br from-[#FD267A] to-[#FF6036] p-[2px]">
                  <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white font-bold text-[#FD267A]">
                    {user.profilePicture && !avatarFailed ? (
                      <img
                        src={user.profilePicture}
                        alt=""
                        onError={() => setAvatarFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      user.firstName?.[0]?.toUpperCase() || "U"
                    )}
                  </span>
                </span>
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`hidden h-4 w-4 text-gray-400 transition-transform duration-200 sm:block ${
                    profileOpen
                      ? "rotate-180 text-[#FD267A]"
                      : "group-hover:text-[#FD267A]"
                  }`}
                  aria-hidden="true"
                >
                  <path d="m5 8 5 5 5-5" />
                </svg>
              </button>

              {/* Dropdown */}
              {profileOpen && (
                <div
                  role="menu"
                  aria-label="Account menu"
                  className="absolute right-0 z-50 mt-3 w-64 origin-top-right animate-[menuIn_150ms_ease-out] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl shadow-pink-900/10"
                >
                  <div className="flex items-center gap-3 border-b border-gray-100 bg-gradient-to-br from-[#FD267A]/10 to-[#FF6036]/10 px-4 py-4">
                    <span className="rounded-full bg-gradient-to-br from-[#FD267A] to-[#FF6036] p-[2px]">
                      <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white font-bold text-[#FD267A]">
                        {user.profilePicture && !avatarFailed ? (
                          <img
                            src={user.profilePicture}
                            alt=""
                            onError={() => setAvatarFailed(true)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          user.firstName?.[0]?.toUpperCase() || "U"
                        )}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-gray-900">
                        {user.firstName} {user.lastName}
                      </p>
                      {user.emailId && (
                        <p className="truncate text-xs text-gray-500">
                          {user.emailId}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="p-2">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        navigate("/profile");
                        closeAll();
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-[#FD267A]/10 hover:text-[#FD267A] focus:bg-[#FD267A]/10 focus:text-[#FD267A] focus:outline-none"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 21a8 8 0 0 1 16 0" />
                      </svg>
                      My Profile
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        navigate("/profile/edit");
                        closeAll();
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-[#FD267A]/10 hover:text-[#FD267A] focus:bg-[#FD267A]/10 focus:text-[#FD267A] focus:outline-none"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                      </svg>
                      Edit Profile
                    </button>
                  </div>

                  <div className="border-t border-gray-100 p-2">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-red-50 hover:text-red-600 focus:bg-red-50 focus:text-red-600 focus:outline-none"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                      </svg>
                      Log Out
                    </button>
                  </div>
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
              className="rounded-lg p-2 text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FD267A]/20 md:hidden"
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
              end={item.path === "/feed"}
              onClick={closeAll}
              className={({ isActive }) =>
                `${mobileLinkClass({ isActive })} flex items-center justify-between`
              }
            >
              <span>{item.name}</span>
              {item.path === "/requests" && requests.length > 0 && (
                <RequestCountHeart count={requests.length} />
              )}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
};

export default Navbar;