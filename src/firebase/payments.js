import { db } from "./firebase";

import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
} from "firebase/firestore";

/* ===========================
   ADD PAYMENT (Member Pays)
=========================== */
export const addPayment = async (data) => {
  return await addDoc(collection(db, "payments"), data);
};

/* ===========================
   GET ALL PAYMENTS (Admin)
=========================== */
export const getPayments = async () => {
  return await getDocs(collection(db, "payments"));
};

/* ===========================
   UPDATE BILL STATUS
=========================== */
export const markBillPaid = async (billId) => {
  const ref = doc(db, "bills", billId);
  return await updateDoc(ref, { status: "Paid" });
};
