import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Sticky } from '../types';
import { uploadImage, deleteImage } from './storage';
import { normalizeSticky } from '../stores/stickyStore';

const STICKIES_COLLECTION = 'stickies';

export const createSticky = async (
  sticky: Omit<Sticky, 'id'>,
  imageFile?: File
): Promise<Sticky> => {
  let imageUrl = sticky.imageUrl;

  if (imageFile) {
    imageUrl = await uploadImage(imageFile);
  }

  const payload = {
    ...sticky,
    imageUrl: imageUrl || '',
    createdAt: sticky.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (db && import.meta.env.VITE_FIREBASE_API_KEY) {
    try {
      const docRef = await addDoc(collection(db, STICKIES_COLLECTION), payload);
      return normalizeSticky({
        ...payload,
        id: docRef.id,
      });
    } catch (error) {
      console.warn('Firestore createSticky failed, using local ID:', error);
    }
  }

  return normalizeSticky({
    ...payload,
    id: `sticky-${Date.now()}`,
  });
};

export const updateSticky = async (
  id: string,
  updates: Partial<Sticky>,
  newImageFile?: File
): Promise<void> => {
  if (newImageFile) {
    if (updates.imageUrl) {
      await deleteImage(updates.imageUrl);
    }
    updates.imageUrl = await uploadImage(newImageFile);
  }

  if (db && import.meta.env.VITE_FIREBASE_API_KEY) {
    try {
      const stickyRef = doc(db, STICKIES_COLLECTION, id);
      await updateDoc(stickyRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.warn('Firestore updateSticky failed:', error);
    }
  }
};

export const deleteSticky = async (id: string, imageUrl?: string): Promise<void> => {
  if (imageUrl) {
    await deleteImage(imageUrl);
  }

  if (db && import.meta.env.VITE_FIREBASE_API_KEY) {
    try {
      await deleteDoc(doc(db, STICKIES_COLLECTION, id));
    } catch (error) {
      console.warn('Firestore deleteSticky failed:', error);
    }
  }
};

export const getUserStickies = async (userId: string): Promise<Sticky[]> => {
  if (db && import.meta.env.VITE_FIREBASE_API_KEY) {
    try {
      const q = query(
        collection(db, STICKIES_COLLECTION),
        where('author.id', '==', userId),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((d) =>
        normalizeSticky({
          id: d.id,
          ...d.data(),
        })
      );
    } catch (error) {
      console.warn('Firestore getUserStickies failed, fallback to local store:', error);
    }
  }
  return [];
};

export const getPublicStickies = async (): Promise<Sticky[]> => {
  if (db && import.meta.env.VITE_FIREBASE_API_KEY) {
    try {
      const q = query(
        collection(db, STICKIES_COLLECTION),
        where('isPublic', '==', true),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((d) =>
        normalizeSticky({
          id: d.id,
          ...d.data(),
        })
      );
    } catch (error) {
      console.warn('Firestore getPublicStickies failed, fallback to local store:', error);
    }
  }
  return [];
};