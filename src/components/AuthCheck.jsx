import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";

const AuthCheck = () => {
  const navigate = useNavigate();

  useEffect(() => {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        const role = localStorage.getItem("role");

        if (role === "admin") navigate("/admin");
        if (role === "member") navigate("/member");
      }
    });
  }, [navigate]);

  return null;
};

export default AuthCheck;
