import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
} from "firebase/firestore";

const notificationRef = collection(db, "notifications");

/* ---------------- ADD NOTIFICATION ---------------- */
export const addNotification = async (data) => {
  return await addDoc(notificationRef, {
    ...data,
    createdAt: new Date(),
  });
};

/* ---------------- GET NOTIFICATIONS BY EMAIL ---------------- */
export const getNotificationsByEmail = async (email) => {
  const q = query(notificationRef, where("memberEmail", "==", email));
  return await getDocs(q);
};

/* ---------------- DELETE NOTIFICATION ---------------- */
export const deleteNotification = async (id) => {
  const notifDoc = doc(db, "notifications", id);
  return await deleteDoc(notifDoc);
};