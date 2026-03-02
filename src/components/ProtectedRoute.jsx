import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { auth } from "../firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";

const ProtectedRoute = ({ children, allowedRole }) => {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setAuthorized(false);
        setLoading(false);
        return;
      }

      try {
        // 🔥 Fetch fresh role from Firestore (More secure than localStorage)
        const userRef = doc(db, "users", firebaseUser.uid);
        const snap = await getDoc(userRef);

        if (!snap.exists()) {
          console.error("User role not found in Firestore");
          setAuthorized(false);
          setLoading(false);
          return;
        }

        const role = snap.data().role;

        // Optional: store role for UI usage
        localStorage.setItem("role", role);

        // ✅ Check role match
        if (!allowedRole || role === allowedRole) {
          setAuthorized(true);
        } else {
          setAuthorized(false);
        }

      } catch (error) {
        console.error("Role verification error:", error);
        setAuthorized(false);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [allowedRole]);

  // ⏳ Loading screen while checking auth + role
  if (loading) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "18px",
          fontWeight: "500",
        }}
      >
        🔄 Checking Access...
      </div>
    );
  }

  // ❌ Not authorized
  if (!authorized) {
    return <Navigate to="/" replace />;
  }

  // ✅ Access granted
  return children;
};

export default ProtectedRoute;