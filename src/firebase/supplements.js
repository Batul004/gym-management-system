import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  increment,
} from "firebase/firestore";

const supplementsRef = collection(db, "supplements");

/* ================= ADD SUPPLEMENT ================= */
export const addSupplement = async (data) => {
  return await addDoc(supplementsRef, {
    name: data.name,
    price: Number(data.price),
    stock: Number(data.stock),
    description: data.description || "",
    imageUrl: data.imageUrl || "",
    totalSold: 0,
    createdAt: new Date(),
  });
};

/* ================= GET SUPPLEMENTS ================= */
export const getSupplements = async () => {
  return await getDocs(supplementsRef);
};

/* ================= UPDATE SUPPLEMENT ================= */
export const updateSupplement = async (id, data) => {
  const supplementDoc = doc(db, "supplements", id);
  return await updateDoc(supplementDoc, data);
};

/* ================= DELETE SUPPLEMENT ================= */
export const deleteSupplement = async (id) => {
  const supplementDoc = doc(db, "supplements", id);
  return await deleteDoc(supplementDoc);
};

/* ================= REDUCE STOCK AFTER PURCHASE ================= */
export const reduceStock = async (id, quantity) => {
  const supplementDoc = doc(db, "supplements", id);

  return await updateDoc(supplementDoc, {
    stock: increment(-quantity),
    totalSold: increment(quantity),
  });
};