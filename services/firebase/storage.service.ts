import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../../config/firebase.config';

/**
 * Storage Service
 * Handles file uploads and deletions in Firebase Cloud Storage
 */

/**
 * Upload a file to a specific path
 * @param file The file to upload
 * @param path The path in storage (e.g., 'profile_pictures/user123.jpg')
 * @returns The download URL of the uploaded file
 */
export const uploadFile = async (file: File, path: string): Promise<string> => {
    try {
        const storageRef = ref(storage, path);
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        return downloadURL;
    } catch (error) {
        console.error('Error uploading file:', error);
        throw error;
    }
};

/**
 * Upload a user profile picture
 * @param userId The ID of the user
 * @param file The image file
 */
export const uploadProfilePicture = async (userId: string, file: File): Promise<string> => {
    const extension = file.name.split('.').pop();
    const path = `profiles/${userId}/avatar.${extension}`;
    return uploadFile(file, path);
};

/**
 * Upload a vendor product/portfolio image
 * @param vendorId The ID of the vendor
 * @param file The image file
 */
export const uploadVendorImage = async (vendorId: string, file: File): Promise<string> => {
    const timestamp = Date.now();
    const path = `vendors/${vendorId}/portfolio/${timestamp}_${file.name}`;
    return uploadFile(file, path);
};

/**
 * Upload an attachment for a quote request
 * @param quoteId The ID of the quote request
 * @param file The file (image or document)
 */
export const uploadQuoteAttachment = async (quoteId: string, file: File): Promise<string> => {
    const path = `quotes/${quoteId}/attachments/${file.name}`;
    return uploadFile(file, path);
};

/**
 * Delete a file from storage
 * @param fileUrl The full download URL of the file to delete
 */
export const deleteFile = async (fileUrl: string): Promise<void> => {
    try {
        const storageRef = ref(storage, fileUrl);
        await deleteObject(storageRef);
    } catch (error) {
        console.error('Error deleting file:', error);
        throw error;
    }
};
