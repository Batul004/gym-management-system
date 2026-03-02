import React, { useState } from "react";
import { loginUser } from "../../firebase/auth";
import { useNavigate } from "react-router-dom";
import AlertMessage from "../../components/AlertMessage";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // ✅ Loading Spinner State
  const [loading, setLoading] = useState(false);

  // ✅ Bootstrap Alert State
  const [alert, setAlert] = useState({
    type: "",
    message: "",
  });

  const navigate = useNavigate();

  // ==========================
  // ✅ LOGIN FUNCTION
  // ==========================
  const handleLogin = async () => {
    try {
      // Clear old alert
      setAlert({ type: "", message: "" });

      // Validation
      if (!email || !password) {
        setAlert({
          type: "warning",
          message: "⚠️ Please enter email and password!",
        });
        return;
      }

      // Start Loading
      setLoading(true);

      // Firebase Login
      const role = await loginUser(email, password);
localStorage.setItem("role", role);
      // Role Redirect
      if (role === "admin") {
        setAlert({
          type: "success",
          message: "✅ Admin Login Successful! Redirecting...",
        });

        setTimeout(() => {
          navigate("/admin");
        }, 1200);
      } else if (role === "member") {
        setAlert({
          type: "success",
          message: "✅ Member Login Successful! Redirecting...",
        });

        setTimeout(() => {
          navigate("/member");
        }, 1200);
      } else {
        setAlert({
          type: "danger",
          message: "❌ Role not found! Please Register first.",
        });
      }
    } catch (error) {
      setAlert({
        type: "danger",
        message: "❌ Login Failed: " + error.message,
      });
    }

    // Stop Loading
    setLoading(false);
  };

  return (
    <div className="container mt-5">
      <div
        className="card card-box p-4 shadow-lg"
        style={{ maxWidth: "450px", margin: "auto" }}
      >
        <h2 className="text-center fw-bold mb-3">
          🏋️ Gym Management Login
        </h2>

        <p className="text-center text-muted">
          Login to access your Dashboard
        </p>

        {/* ✅ Bootstrap Alert */}
        <AlertMessage type={alert.type} message={alert.message} />

        {/* Email */}
        <input
          type="email"
          className="form-control my-2"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* Password */}
        <input
          type="password"
          className="form-control my-2"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* Login Button with Spinner */}
        <button
          className="btn btn-dark w-100 mt-3 btn-modern"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2"></span>
              Logging in...
            </>
          ) : (
            "Login"
          )}
        </button>

        {/* Register Link */}
        <p className="text-center mt-3">
          New User?{" "}
          <span
            className="fw-bold"
            style={{ color: "blue", cursor: "pointer" }}
            onClick={() => navigate("/register")}
          >
            Register Here
          </span>
        </p>
      </div>
    </div>
  );
};

export default Login;
