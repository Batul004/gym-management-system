import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { app } from "./firebase";

const storage = getStorage(app);

export const uploadImage = async (file) => {
  const storageRef = ref(storage, `supplements/${file.name}`);
  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
};