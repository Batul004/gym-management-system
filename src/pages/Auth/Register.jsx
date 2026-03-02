import React, { useState } from "react";
import { auth, db } from "../../firebase/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import AlertMessage from "../../components/AlertMessage";

const Register = () => {
  // ==============================
  // 🔹 States
  // ==============================
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feePackage, setFeePackage] = useState("Silver");

  const [loading, setLoading] = useState(false);

  const [alert, setAlert] = useState({
    type: "",
    message: "",
  });

  const navigate = useNavigate();

  // ==============================
  // 📅 Expiry Calculator
  // ==============================
  const calculateExpiry = (packageName) => {
    const today = new Date();

    const packageDuration = {
      Silver: 1,     // 1 month
      Gold: 3,       // 3 months
      Platinum: 6,   // 6 months
    };

    const months = packageDuration[packageName] || 1;

    today.setMonth(today.getMonth() + months);
    return today;
  };

  // ==============================
  // ✅ Register Function
  // ==============================
  const handleRegister = async () => {
    try {
      setAlert({ type: "", message: "" });

      // Validation
      if (!name || !email || !password || !feePackage) {
        setAlert({
          type: "warning",
          message: "⚠️ Please fill all fields!",
        });
        return;
      }

      if (password.length < 6) {
        setAlert({
          type: "warning",
          message: "⚠️ Password must be at least 6 characters!",
        });
        return;
      }

      setLoading(true);

      // 🔥 Create Firebase Auth Account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const uid = userCredential.user.uid;

      // 💾 Save Member Data in Firestore
      await setDoc(doc(db, "users", uid), {
        name,
        email,
        role: "member",           // 🔒 Fixed role
        feePackage,
        status: "active",         // 🔒 Default active
        createdAt: serverTimestamp(),
        expiryDate: calculateExpiry(feePackage),
        photoURL: "",
      });

      setAlert({
        type: "success",
        message: "✅ Registered Successfully! Redirecting...",
      });

      setTimeout(() => {
        navigate("/");
      }, 1500);

    } catch (error) {
      setAlert({
        type: "danger",
        message: "❌ Registration Failed: " + error.message,
      });
    }

    setLoading(false);
  };

  // ==============================
  // 🎨 UI
  // ==============================
  return (
    <div className="container mt-5">
      <div
        className="card p-4 shadow-lg"
        style={{ maxWidth: "450px", margin: "auto" }}
      >
        <h2 className="text-center fw-bold mb-3">
          🏋️ Gym Register
        </h2>

        <p className="text-center text-muted">
          Create your Gym Account
        </p>

        {/* Alert */}
        <AlertMessage type={alert.type} message={alert.message} />

        {/* Name */}
        <input
          type="text"
          className="form-control my-2"
          placeholder="Enter Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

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

        {/* Package */}
        <select
          className="form-control my-2"
          value={feePackage}
          onChange={(e) => setFeePackage(e.target.value)}
        >
          <option value="Silver">Silver (1 Month)</option>
          <option value="Gold">Gold (3 Months)</option>
          <option value="Platinum">Platinum (6 Months)</option>
        </select>

        {/* Register Button */}
        <button
          className="btn btn-primary w-100 mt-3"
          onClick={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2"></span>
              Registering...
            </>
          ) : (
            "Register"
          )}
        </button>

        {/* Login Redirect */}
        <p className="text-center mt-3">
          Already have an account?{" "}
          <span
            style={{ color: "blue", cursor: "pointer" }}
            onClick={() => navigate("/")}
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
};

export default Register;