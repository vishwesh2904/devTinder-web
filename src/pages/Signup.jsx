import { useState } from "react";
import { Link } from "react-router-dom";

const Signup = () => {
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

  const handleSignup = (e) => {
    e.preventDefault();
    console.log(formData);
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

            <input
              name="password"
              type="password"
              placeholder="Create Password"
              className={inputStyle}
              value={formData.password}
              onChange={handleChange}
              required
            />

            <button type="submit" className="btn btn-primary w-full">
              Create Account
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
