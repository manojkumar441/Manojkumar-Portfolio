import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { isFirebaseConfigured, storage } from './firebase';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Uploads an image or PDF asset to Firebase Storage under portfolio/{category}/
 * and reports upload progress (0-100).
 */
export function uploadPortfolioFile(file, category = 'other', onProgress) {
  return new Promise((resolve, reject) => {
    if (!isFirebaseConfigured || !storage) {
      reject(new Error('Firebase Storage is not configured. Check VITE_FIREBASE_* environment variables.'));
      return;
    }

    if (!file) {
      reject(new Error('No file selected.'));
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      reject(new Error('File size exceeds the 10 MB limit.'));
      return;
    }

    const isAllowedType =
      file.type.startsWith('image/') || file.type === 'application/pdf';
    if (!isAllowedType) {
      reject(new Error('Only image files and PDF documents are supported.'));
      return;
    }

    const safeCategory = ['resume', 'profile', 'project', 'certificate', 'other'].includes(
      category
    )
      ? category
      : 'other';

    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `portfolio/${safeCategory}/${Date.now()}_${cleanName}`;
    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
    });

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (typeof onProgress === 'function' && snapshot.totalBytes > 0) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(pct);
        }
      },
      (error) => {
        if (error?.code === 'storage/unauthorized') {
          reject(
            new Error(
              'Storage upload denied by security rules. Ensure merged storage.rules are deployed in Firebase Console or paste a direct file URL.'
            )
          );
          return;
        }
        reject(error);
      },
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve({
            url,
            storagePath,
            fileName: file.name,
            fileType: file.type,
            sizeBytes: file.size,
            category: safeCategory,
          });
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function deletePortfolioFile(storagePath) {
  if (!storagePath || !storage) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch (error) {
    if (error?.code !== 'storage/object-not-found') {
      throw error;
    }
  }
}
