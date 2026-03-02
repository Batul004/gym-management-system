import { db, auth } from "./firebase";
import { logAction } from "./logger";

import {
  collection,
  getDocs,
  deleteDoc,
  updateDoc,
  doc,
  setDoc,
  serverTimestamp,
  query,
  where,
  getDoc,
} from "firebase/firestore";

import {
  createUserWithEmailAndPassword,
} from "firebase/auth";

/* =====================================================
   📅 MEMBERSHIP EXPIRY CALCULATOR
===================================================== */
const calculateExpiry = (packageName) => {
  const today = new Date();
  let months = 1;

  if (packageName === "Gold") months = 3;
  if (packageName === "Platinum") months = 6;

  today.setMonth(today.getMonth() + months);
  return today;
};

/* =====================================================
   👑 ADMIN ADD MEMBER
   (Creates Auth account + Firestore document)
===================================================== */
export const addMember = async (data) => {
  try {
    const { name, email, password, feePackage } = data;

    if (!name || !email || !password || !feePackage) {
      throw new Error("All fields are required");
    }

    // Save current admin before creating member
    const currentAdmin = auth.currentUser;

    // 1️⃣ Create Firebase Auth account
    const userCredential =
      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

    const uid = userCredential.user.uid;

    // 2️⃣ Save member data in Firestore
    await setDoc(doc(db, "users", uid), {
      name,
      email,
      role: "member",
      feePackage,
      createdAt: serverTimestamp(),
      expiryDate: calculateExpiry(feePackage),
      photoURL: "",
      status: "active",
    });

    // 🔥 Re-login admin automatically
    if (currentAdmin) {
      await auth.updateCurrentUser(currentAdmin);
    }

    logAction("Admin Added Member");

    return "Member Added Successfully";
  } catch (error) {
    console.error("Add Member Error:", error);
    throw new Error(error.message);
  }
};

/* =====================================================
   📋 GET ALL MEMBERS (Only role = member)
===================================================== */
export const getMembers = async () => {
  try {
    const q = query(
      collection(db, "users"),
      where("role", "==", "member")
    );

    const snapshot = await getDocs(q);

    return snapshot;
  } catch (error) {
    console.error("Error fetching members:", error);
    throw new Error(error.message);
  }
};

/* =====================================================
   🔎 GET SINGLE MEMBER BY ID
===================================================== */
export const getMemberById = async (uid) => {
  try {
    const snap = await getDoc(doc(db, "users", uid));

    if (!snap.exists()) {
      throw new Error("Member not found");
    }

    return snap.data();
  } catch (error) {
    throw new Error(error.message);
  }
};

/* =====================================================
   ✏ UPDATE MEMBER
===================================================== */
export const updateMember = async (uid, updatedData) => {
  try {
    const memberRef = doc(db, "users", uid);

    // If package updated → recalculate expiry
    if (updatedData.feePackage) {
      updatedData.expiryDate =
        calculateExpiry(updatedData.feePackage);
    }

    await updateDoc(memberRef, updatedData);

    logAction("Admin Updated Member");

    return "Member Updated Successfully";
  } catch (error) {
    console.error("Update Member Error:", error);
    throw new Error(error.message);
  }
};

/* =====================================================
   ❌ DELETE MEMBER
===================================================== */
export const deleteMember = async (uid) => {
  try {
    await deleteDoc(doc(db, "users", uid));

    logAction("Admin Deleted Member");

    return "Member Deleted Successfully";
  } catch (error) {
    console.error("Delete Member Error:", error);
    throw new Error(error.message);
  }
};