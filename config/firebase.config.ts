// Firebase Configuration
// This file initializes Firebase with your project credentials

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBXkpSaIhSrC6SDKJJdy9AE0OGgasPioEg",
    authDomain: "solar-bangla.firebaseapp.com",
    projectId: "solar-bangla",
    storageBucket: "solar-bangla.firebasestorage.app",
    messagingSenderId: "964957647792",
    appId: "1:964957647792:web:64338092d12036b0f79c75",
    measurementId: "G-B3W5R254V5"
};

import { getAnalytics } from 'firebase/analytics';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export { analytics };
export default app;
