import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
  deleteDoc,
} from "firebase/firestore";

const billsRef = collection(db, "bills");

/* ---------------- CREATE BILL ---------------- */
export const createBill = async (billData) => {
  return await addDoc(billsRef, {
    ...billData,
    createdAt: new Date(),
  });
};

/* ---------------- GET ALL BILLS ---------------- */
export const getBills = async () => {
  return await getDocs(billsRef);
};

/* ---------------- GET BILLS BY MEMBER ---------------- */
export const getBillsByEmail = async (email) => {
  const q = query(billsRef, where("memberEmail", "==", email));
  return await getDocs(q);
};

/* ---------------- UPDATE BILL STATUS ---------------- */
export const updateBillStatus = async (id, status) => {
  const billDoc = doc(db, "bills", id);
  return await updateDoc(billDoc, { status });
};

/* ---------------- DELETE BILL ---------------- */
export const deleteBill = async (id) => {
  const billDoc = doc(db, "bills", id);
  return await deleteDoc(billDoc);
};