import { auth, db } from "./firebase";
import {
  signInWithEmailAndPassword,
  signOut,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

/* =====================================================
   🔐 LOGIN USER (Role Based)
===================================================== */
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    const uid = userCredential.user.uid;

    const userRef = doc(db, "users", uid);
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      throw new Error("User data not found in Firestore");
    }

    const userData = snap.data();

    if (!userData.role) {
      throw new Error("Role field missing in Firestore");
    }

    // 🔹 Save role + userId
    localStorage.setItem("role", userData.role);
    localStorage.setItem("uid", uid);

    // 🔹 Optional: Check membership expiry
    if (userData.expiryDate) {
      const today = new Date();
      const expiry = new Date(userData.expiryDate.seconds * 1000);

      if (today > expiry) {
        console.warn("⚠ Membership expired");
      }
    }

    return userData.role;
  } catch (error) {
    throw new Error(error.message);
  }
};

/* =====================================================
   👑 ADMIN CREATE MEMBER
===================================================== */
export const registerMember = async (
  name,
  email,
  password,
  feePackage
) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    const uid = userCredential.user.uid;

    // 🔹 Calculate expiry (1 month default)
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + 1);

    await setDoc(doc(db, "users", uid), {
      name,
      email,
      role: "member",
      feePackage,
      createdAt: serverTimestamp(),
      expiryDate: expiry,
      photoURL: "",
    });

    return "Member Created Successfully";
  } catch (error) {
    throw new Error(error.message);
  }
};

/* =====================================================
   👤 GET CURRENT USER DATA
===================================================== */
export const getCurrentUserData = async () => {
  try {
    const user = auth.currentUser;
    if (!user) return null;

    const snap = await getDoc(doc(db, "users", user.uid));

    if (!snap.exists()) return null;

    return { uid: user.uid, ...snap.data() };
  } catch (error) {
    console.error(error);
    return null;
  }
};

/* =====================================================
   🔄 UPDATE USER PROFILE
===================================================== */
export const updateUserProfile = async (uid, data) => {
  try {
    await updateDoc(doc(db, "users", uid), data);
    return "Profile Updated";
  } catch (error) {
    throw new Error(error.message);
  }
};

/* =====================================================
   🚪 LOGOUT
===================================================== */
export const logoutUser = async () => {
  try {
    localStorage.removeItem("role");
    localStorage.removeItem("uid");
    await signOut(auth);
  } catch (error) {
    throw new Error(error.message);
  }
};

/* =====================================================
   👂 AUTH STATE LISTENER
===================================================== */
export const listenAuthState = (callback) => {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) {
        callback({ uid: user.uid, ...snap.data() });
      }
    } else {
      callback(null);
    }
  });
};