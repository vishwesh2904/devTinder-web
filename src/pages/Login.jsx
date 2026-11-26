import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addUser } from "../features/users/userSlice";
import { API_BASE_URL } from "../config/api";

const FlameIcon = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2c.5 3-1.5 4.8-3 6.5C7.5 10.2 6 12 6 14.5A6 6 0 0 0 12 21a6 6 0 0 0 6-6.5c0-2-1-3.6-2-4.8-.3 1.2-1 2-1.8 2.3.4-3.2-.6-6.6-2.2-8z" />
  </svg>
);

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 " +
  "focus:border-[#FD267A] focus:outline-none focus:ring-4 focus:ring-[#FD267A]/15 transition-all";

const Login = () => {
  const [email, setEmail] = useState("virat@eg.com");
  const [password, setPassword] = useState("Virat@1234");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
 
  

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = useSelector((store) => store.user);

  // Message passed from a redirect (e.g. "Please log in first"), and the page the user originally wanted
  const [error, setError] = useState(location.state?.message || null);
  const redirectTo = location.state?.from?.pathname || "/feed";

  // Already logged in, no reason to see the login form
  if (currentUser) return <Navigate to="/feed" replace />;

  const handleLogin = async (event) => {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/login`,
        { emailId: email.trim(), password },
        { withCredentials: true }
      );

      const user = response.data?.data ?? response.data?.user ?? response.data;
      if (!user || typeof user !== "object" || Array.isArray(user)) {
        throw new Error("Login response did not contain user data");
      }

      dispatch(addUser(user));
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const data = err.response?.data;
      setError(
        (typeof data === "string" ? data : data?.message || data?.error) ||
          "Login failed. Please check your credentials and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-[#FD267A]/10 via-white to-[#FF6036]/10">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-[#FD267A]/10 border border-gray-100 p-8 sm:p-10">
        {/* Logo */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-1.5" aria-label="devTinder home">
            <FlameIcon className="w-9 h-9 text-[#FD267A]" />
            <span className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-[#FD267A] to-[#FF6036] bg-clip-text text-transparent">
              devTinder
            </span>
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 mt-8">Welcome back</h1>
          <p className="text-gray-500 mt-2 text-sm">
            Sign in to continue your developer journey.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 shrink-0 mt-px" aria-hidden="true">
              <path d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM9 6h2v5H9V6zm0 6h2v2H9v-2z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="mt-6 space-y-5" noValidate={false}>
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Email address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={inputClass}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              required
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                className={`${inputClass} pr-16`}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-3 px-2 text-sm font-semibold text-gray-500 hover:text-[#FD267A]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-gradient-to-r from-[#FD267A] to-[#FF6036] py-3 text-base font-bold text-white
                       shadow-lg shadow-[#FD267A]/30 hover:shadow-xl hover:shadow-[#FD267A]/40 hover:brightness-105
                       active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            {loading ? (
              <span className="inline-flex items-center justify-center gap-2">
                <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                  <path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
                Signing in...
              </span>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Register */}
        <p className="text-center text-sm mt-8 text-gray-500">
          Don't have an account?
          <Link to="/signup" className="ml-1 font-bold text-[#FD267A] hover:underline">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;