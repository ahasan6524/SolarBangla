// Firebase User Service
// Manages user profiles and user-specific data in Firestore

import {
    doc,
    setDoc,
    getDoc,
    updateDoc,
    collection,
    addDoc,
    query,
    getDocs,
    orderBy,
    Timestamp
} from 'firebase/firestore';
import { db } from '../../config/firebase.config';
import {
    UserProfile,
    SolarEstimate,
    SolarCalculationInput,
    SolarCalculationResult,
    UserQuoteReference
} from '../../types';

/**
 * Create a new user profile in Firestore
 */
export const createUserProfile = async (userProfile: UserProfile): Promise<void> => {
    try {
        const userRef = doc(db, 'users', userProfile.uid);
        await setDoc(userRef, {
            ...userProfile,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        });
    } catch (error: any) {
        console.error('Error creating user profile:', error);
        throw new Error(`Failed to create user profile: ${error.message || error.code}`);
    }
};

/**
 * Get user profile by UID
 */
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
    try {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
            const data = userSnap.data();
            return {
                ...data,
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
                updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt
            } as UserProfile;
        }
        return null;
    } catch (error: any) {
        console.error('Error getting user profile:', error);
        throw new Error(`Failed to get user profile: ${error.message || error.code}`);
    }
};

/**
 * Update user profile
 */
export const updateUserProfile = async (
    uid: string,
    updates: Partial<UserProfile>
): Promise<void> => {
    try {
        const userRef = doc(db, 'users', uid);
        await updateDoc(userRef, {
            ...updates,
            updatedAt: Timestamp.now()
        });
    } catch (error: any) {
        console.error('Error updating user profile:', error);
        throw new Error('Failed to update user profile');
    }
};

/**
 * Save a solar estimate for a user
 */
export const saveSolarEstimate = async (
    uid: string,
    input: SolarCalculationInput,
    result: SolarCalculationResult
): Promise<string> => {
    try {
        const estimatesRef = collection(db, 'users', uid, 'solar_estimates');
        const estimateData: Omit<SolarEstimate, 'estimateId'> = {
            input,
            result,
            createdAt: Timestamp.now()
        };

        const docRef = await addDoc(estimatesRef, estimateData);
        return docRef.id;
    } catch (error: any) {
        console.error('Error saving solar estimate:', error);
        throw new Error('Failed to save solar estimate');
    }
};

/**
 * Get all solar estimates for a user
 */
export const getUserSolarEstimates = async (uid: string): Promise<SolarEstimate[]> => {
    try {
        const estimatesRef = collection(db, 'users', uid, 'solar_estimates');
        const q = query(estimatesRef, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);

        const estimates: SolarEstimate[] = [];
        querySnapshot.forEach((doc) => {
            estimates.push({
                estimateId: doc.id,
                ...doc.data()
            } as SolarEstimate);
        });

        return estimates;
    } catch (error: any) {
        console.error('Error getting solar estimates:', error);
        throw new Error('Failed to get solar estimates');
    }
};

/**
 * Get user's quote requests
 */
export const getUserQuoteRequests = async (uid: string): Promise<UserQuoteReference[]> => {
    try {
        const quotesRef = collection(db, 'users', uid, 'quote_requests');
        const q = query(quotesRef, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);

        const quotes: UserQuoteReference[] = [];
        querySnapshot.forEach((doc) => {
            quotes.push({
                quoteId: doc.id,
                ...doc.data()
            } as UserQuoteReference);
        });

        return quotes;
    } catch (error: any) {
        console.error('Error getting quote requests:', error);
        throw new Error('Failed to get quote requests');
    }
};

/**
 * Add a quote request reference to user's subcollection
 */
export const addUserQuoteReference = async (
    uid: string,
    quoteId: string,
    vendorId: string,
    vendorName: string,
    status: string
): Promise<void> => {
    try {
        const quoteRef = doc(db, 'users', uid, 'quote_requests', quoteId);
        await setDoc(quoteRef, {
            quoteId,
            vendorId,
            vendorName,
            status,
            createdAt: Timestamp.now()
        });
    } catch (error: any) {
        console.error('Error adding quote reference:', error);
        throw new Error('Failed to add quote reference');
    }
};

/**
 * Get all users (admin only)
 */
export const getAllUsers = async (): Promise<UserProfile[]> => {
    try {
        const usersRef = collection(db, 'users');
        const querySnapshot = await getDocs(usersRef);

        const users: UserProfile[] = [];
        querySnapshot.forEach((doc) => {
            users.push(doc.data() as UserProfile);
        });

        return users;
    } catch (error: any) {
        console.error('Error getting all users:', error);
        throw new Error('Failed to get all users');
    }
};
