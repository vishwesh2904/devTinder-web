import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useDispatch } from "react-redux";
import { addUser } from "../features/users/userSlice";
import { API_BASE_URL } from "../config/api";

const Signup = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const inputStyle = `
  input input-bordered
  w-full
  bg-white
  text-gray-800
  border-2
  border-gray-300
  rounded-lg
  placeholder:text-gray-400
  focus:border-primary
  focus:outline-none
  focus:ring-2
  focus:ring-primary/20
  transition-all duration-200
`;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await axios.post(
        `${API_BASE_URL}/signup`,
        {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          emailId: formData.email.trim(),
          password: formData.password,
        },
        { withCredentials: true }
      );
      const user = response.data?.data ?? response.data?.user ?? response.data;
      if (!user || typeof user !== "object" || Array.isArray(user)) {
        throw new Error("Signup response did not contain user data");
      }
      dispatch(addUser(user));
      navigate("/profile/edit", { replace: true });
    } catch (err) {
      const data = err.response?.data;
      setError(
        (typeof data === "string" ? data : data?.message || data?.error) ||
          "Signup failed. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-200 flex items-center justify-center p-4">
      <div className="card bg-base-100 shadow-2xl w-full max-w-md border border-base-300">
        <div className="card-body p-8">
          <div className="text-center mb-5">
            <Link to="/" className="text-3xl font-extrabold">
              <span className="text-primary">dev</span>
              <span className="text-secondary">Tinder</span> ♥
            </Link>

            <h2 className="text-2xl font-bold mt-6">Create Account</h2>

            <p className="text-base-content/60 mt-2">
              Find your perfect developer match.
            </p>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <input
                name="firstName"
                type="text"
                placeholder="First Name"
                className={inputStyle}
                value={formData.firstName}
                onChange={handleChange}
                required
              />

              <input
                name="lastName"
                type="text"
                placeholder="Last Name"
                className={inputStyle}
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>

            <input
              name="email"
              type="email"
              placeholder="Email Address"
              className={inputStyle}
              value={formData.email}
              onChange={handleChange}
              required
            />

            <div className="relative">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create Password"
                autoComplete="new-password"
                className={`${inputStyle} pr-16`}
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-3 px-2 text-sm font-semibold text-gray-500 hover:text-primary"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary w-full">
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center text-sm mt-5 text-base-content/70">
            Already have an account?
            <Link to="/login" className="text-primary font-bold ml-1">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
