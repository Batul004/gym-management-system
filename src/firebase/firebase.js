import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

import { initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDlxkQ-6yQFLrV9RlOWvnfXEzKRxZllHAs",
  authDomain: "gym-management-system-c9fa9.firebaseapp.com",
  projectId: "gym-management-system-c9fa9",
  storageBucket: "gym-management-system-c9fa9.appspot.com",
  messagingSenderId: "307578880022",
  appId: "1:307578880022:web:51b88599192c905adb7537",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});
