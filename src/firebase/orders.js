import { collection, addDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "./firebase";

const ordersRef = collection(db, "orders");

export const addOrder = async (data) => {
  return await addDoc(ordersRef, data);
};

export const getOrders = async () => {
  const snap = await getDocs(ordersRef);
  return snap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

export const getOrdersByEmail = async (email) => {
  const q = query(ordersRef, where("userEmail", "==", email));
  const snap = await getDocs(q);
  return snap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};