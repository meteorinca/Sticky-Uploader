import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../config/firebase';
import { v4 as uuidv4 } from 'uuid';

export const uploadImage = async (file: File): Promise<string> => {
  // If Firebase Storage is available and configured
  if (storage && import.meta.env.VITE_FIREBASE_API_KEY) {
    try {
      const fileExtension = file.name.split('.').pop();
      const fileName = `${uuidv4()}.${fileExtension}`;
      const storageRef = ref(storage, `images/${fileName}`);

      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
    } catch (error) {
      console.warn('Firebase storage upload failed, falling back to Data URL:', error);
    }
  }

  // Fallback: Convert to Base64 Data URL for high-capacity local & IndexedDB storage
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

export const deleteImage = async (imageUrl: string): Promise<void> => {
  if (!imageUrl.startsWith('http') || !storage) {
    return; // Data URL or offline
  }

  try {
    const imageRef = ref(storage, imageUrl);
    await deleteObject(imageRef);
  } catch (error) {
    console.warn('Error deleting image from Firebase storage:', error);
  }
};