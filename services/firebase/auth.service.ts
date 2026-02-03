// Firebase Authentication Service
// Handles user authentication (email/password, Google OAuth)

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    GoogleAuthProvider,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    User
} from 'firebase/auth';
import { auth } from '../../config/firebase.config';
import { UserProfile } from '../../types';
import { createUserProfile, getUserProfile } from './user.service.ts';

const googleProvider = new GoogleAuthProvider();

/**
 * Register a new user with email and password
 */
export const register = async (
    email: string,
    password: string,
    displayName: string,
    phone: string,
    address: string,
    district: string
): Promise<UserProfile> => {
    try {
        // Create Firebase Auth user
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Create user profile in Firestore
        const userProfile: UserProfile = {
            uid: user.uid,
            email: user.email!,
            displayName,
            role: 'USER',
            phone,
            address,
            district,
            photoURL: user.photoURL || null,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        await createUserProfile(userProfile);
        return userProfile;
    } catch (error: any) {
        console.error('Registration error:', error);
        throw new Error(error.message || 'Failed to register user');
    }
};

/**
 * Login with email and password
 */
export const login = async (email: string, password: string): Promise<UserProfile> => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Get user profile from Firestore
        const userProfile = await getUserProfile(user.uid);
        if (!userProfile) {
            throw new Error('User profile not found');
        }

        return userProfile;
    } catch (error: any) {
        console.error('Login error:', error);
        throw new Error(error.message || 'Failed to login');
    }
};

/**
 * Login with Google OAuth
 */
export const loginWithGoogle = async (): Promise<UserProfile> => {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;

        // Check if user profile exists
        let userProfile = await getUserProfile(user.uid);

        // If not, create a new profile
        if (!userProfile) {
            userProfile = {
                uid: user.uid,
                email: user.email!,
                displayName: user.displayName || 'Google User',
                role: 'USER',
                photoURL: user.photoURL || null,
                createdAt: new Date(),
                updatedAt: new Date()
            };
            await createUserProfile(userProfile);
        }

        return userProfile;
    } catch (error: any) {
        console.error('Google login error:', error);
        throw new Error(error.message || 'Failed to login with Google');
    }
};

/**
 * Sign out current user
 */
export const signOut = async (): Promise<void> => {
    try {
        await firebaseSignOut(auth);
    } catch (error: any) {
        console.error('Sign out error:', error);
        throw new Error(error.message || 'Failed to sign out');
    }
};

/**
 * Listen to authentication state changes
 */
export const onAuthStateChange = (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, callback);
};

/**
 * Get current authenticated user
 */
export const getCurrentUser = (): User | null => {
    return auth.currentUser;
};
