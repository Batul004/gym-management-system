import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove,
  onSnapshot,
} from "firebase/firestore";
import { db, auth } from "./firebase";

/* ================================================== */
/* 📦 COLLECTION */
/* ================================================== */

const dietRef = collection(db, "dietPlans");

/* ================================================== */
/* 1️⃣ ADD DIET PLAN */
/* ================================================== */

export const addDietPlan = async (data) => {
  if (!data.title || !data.membershipType) {
    throw new Error("Title & Membership required");
  }

  return await addDoc(dietRef, {
    title: data.title.trim(),
    description: data.description || "",
    imageUrl: data.imageUrl || "",
    weeklyPlan: data.weeklyPlan || {},
    membershipType: data.membershipType, // Gold / Silver / Platinum
    views: 0,
    likes: 0,
    likedBy: [],
    assignedTo: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

/* ================================================== */
/* 2️⃣ REALTIME GET ALL DIETS */
/* ================================================== */

export const subscribeToDietPlans = (callback) => {
  const q = query(dietRef, orderBy("createdAt", "desc"));

  return onSnapshot(q, (snapshot) => {
    const diets = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    callback(diets);
  });
};

/* ================================================== */
/* 3️⃣ NORMAL FETCH */
/* ================================================== */

export const getDietPlans = async () => {
  const q = query(dietRef, orderBy("createdAt", "desc"));
  return await getDocs(q);
};

/* ================================================== */
/* 4️⃣ GET SINGLE DIET */
/* ================================================== */

export const getDietPlanById = async (id) => {
  const snap = await getDoc(doc(db, "dietPlans", id));
  if (!snap.exists()) throw new Error("Diet not found");
  return snap;
};

/* ================================================== */
/* 5️⃣ UPDATE */
/* ================================================== */

export const updateDietPlan = async (id, data) => {
  return await updateDoc(doc(db, "dietPlans", id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

/* ================================================== */
/* 6️⃣ DELETE */
/* ================================================== */

export const deleteDietPlan = async (id) => {
  return await deleteDoc(doc(db, "dietPlans", id));
};

/* ================================================== */
/* 7️⃣ INCREASE VIEW */
/* ================================================== */

export const increaseView = async (id) => {
  return await updateDoc(doc(db, "dietPlans", id), {
    views: increment(1),
  });
};

/* ================================================== */
/* 8️⃣ SIMPLE INCREASE LIKE (OPTIONAL - BACKWARD SAFE) */
/* ================================================== */

export const increaseLike = async (id) => {
  return await updateDoc(doc(db, "dietPlans", id), {
    likes: increment(1),
  });
};

/* ================================================== */
/* 9️⃣ TOGGLE LIKE (RECOMMENDED) */
/* ================================================== */

export const toggleLike = async (planId) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not logged in");

  const planRef = doc(db, "dietPlans", planId);
  const snap = await getDoc(planRef);

  if (!snap.exists()) return;

  const data = snap.data();
  const alreadyLiked = data.likedBy?.includes(user.uid);

  if (alreadyLiked) {
    await updateDoc(planRef, {
      likes: increment(-1),
      likedBy: arrayRemove(user.uid),
    });
  } else {
    await updateDoc(planRef, {
      likes: increment(1),
      likedBy: arrayUnion(user.uid),
    });
  }
};

/* ================================================== */
/* 🔟 ASSIGN DIET TO MEMBER */
/* ================================================== */

export const assignDietToMember = async (planId, memberId) => {
  return await updateDoc(doc(db, "dietPlans", planId), {
    assignedTo: arrayUnion(memberId),
    updatedAt: serverTimestamp(),
  });
};

/* ================================================== */
/* 1️⃣1️⃣ REMOVE ASSIGNED MEMBER */
/* ================================================== */

export const removeAssignedMember = async (planId, memberId) => {
  return await updateDoc(doc(db, "dietPlans", planId), {
    assignedTo: arrayRemove(memberId),
    updatedAt: serverTimestamp(),
  });
};

/* ================================================== */
/* 1️⃣2️⃣ AUTO ASSIGN BY MEMBERSHIP */
/* ================================================== */

export const autoAssignDiet = async (membershipType) => {
  const q = query(
    dietRef,
    where("membershipType", "==", membershipType)
  );

  const snap = await getDocs(q);
  if (snap.empty) return null;

  const plan = snap.docs[0];

  return {
    id: plan.id,
    ...plan.data(),
  };
};

/* ================================================== */
/* 1️⃣3️⃣ GET DIET BY MEMBER */
/* ================================================== */

export const getDietByMember = async (memberId) => {
  const q = query(
    dietRef,
    where("assignedTo", "array-contains", memberId)
  );

  return await getDocs(q);
};
