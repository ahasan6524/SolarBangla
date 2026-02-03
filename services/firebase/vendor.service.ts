// Firebase Vendor Service
// Manages vendor profiles and vendor-related data

import {
    doc,
    setDoc,
    getDoc,
    updateDoc,
    collection,
    query,
    where,
    getDocs,
    orderBy,
    Timestamp
} from 'firebase/firestore';
import { db } from '../../config/firebase.config';
import { VendorProfile } from '../../types';

/**
 * Create a new vendor profile
 */
export const createVendor = async (vendorData: Omit<VendorProfile, 'vendorId' | 'createdAt' | 'updatedAt'>): Promise<string> => {
    try {
        const vendorRef = doc(collection(db, 'vendors'));
        const vendorId = vendorRef.id;

        const vendor: VendorProfile = {
            ...vendorData,
            vendorId,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        };

        await setDoc(vendorRef, vendor);
        return vendorId;
    } catch (error: any) {
        console.error('Error creating vendor:', error);
        throw new Error('Failed to create vendor');
    }
};

/**
 * Get vendor by ID
 */
export const getVendor = async (vendorId: string): Promise<VendorProfile | null> => {
    try {
        const vendorRef = doc(db, 'vendors', vendorId);
        const vendorSnap = await getDoc(vendorRef);

        if (vendorSnap.exists()) {
            return vendorSnap.data() as VendorProfile;
        }
        return null;
    } catch (error: any) {
        console.error('Error getting vendor:', error);
        throw new Error('Failed to get vendor');
    }
};

/**
 * Update vendor profile
 */
export const updateVendor = async (
    vendorId: string,
    updates: Partial<VendorProfile>
): Promise<void> => {
    try {
        const vendorRef = doc(db, 'vendors', vendorId);
        await updateDoc(vendorRef, {
            ...updates,
            updatedAt: Timestamp.now()
        });
    } catch (error: any) {
        console.error('Error updating vendor:', error);
        throw new Error('Failed to update vendor');
    }
};

/**
 * Get all active vendors
 */
export const getActiveVendors = async (): Promise<VendorProfile[]> => {
    try {
        const vendorsRef = collection(db, 'vendors');
        const q = query(
            vendorsRef,
            where('status', '==', 'ACTIVE'),
            orderBy('rating.average', 'desc')
        );
        const querySnapshot = await getDocs(q);

        const vendors: VendorProfile[] = [];
        querySnapshot.forEach((doc) => {
            vendors.push(doc.data() as VendorProfile);
        });

        return vendors;
    } catch (error: any) {
        console.error('Error getting active vendors:', error);
        throw new Error('Failed to get active vendors');
    }
};

/**
 * Get all vendors (admin only)
 */
export const getAllVendors = async (): Promise<VendorProfile[]> => {
    try {
        const vendorsRef = collection(db, 'vendors');
        const querySnapshot = await getDocs(vendorsRef);

        const vendors: VendorProfile[] = [];
        querySnapshot.forEach((doc) => {
            vendors.push(doc.data() as VendorProfile);
        });

        return vendors;
    } catch (error: any) {
        console.error('Error getting all vendors:', error);
        throw new Error('Failed to get all vendors');
    }
};

/**
 * Update vendor rating
 */
export const updateVendorRating = async (
    vendorId: string,
    newRating: number
): Promise<void> => {
    try {
        const vendor = await getVendor(vendorId);
        if (!vendor) {
            throw new Error('Vendor not found');
        }

        const currentAverage = vendor.rating.average;
        const currentTotal = vendor.rating.totalReviews;

        // Calculate new average
        const newTotal = currentTotal + 1;
        const newAverage = ((currentAverage * currentTotal) + newRating) / newTotal;

        await updateVendor(vendorId, {
            rating: {
                average: Math.round(newAverage * 10) / 10, // Round to 1 decimal
                totalReviews: newTotal
            }
        });
    } catch (error: any) {
        console.error('Error updating vendor rating:', error);
        throw new Error('Failed to update vendor rating');
    }
};

/**
 * Update vendor status
 */
export const updateVendorStatus = async (
    vendorId: string,
    status: 'ACTIVE' | 'INACTIVE' | 'PENDING'
): Promise<void> => {
    try {
        await updateVendor(vendorId, { status });
    } catch (error: any) {
        console.error('Error updating vendor status:', error);
        throw new Error('Failed to update vendor status');
    }
};

/**
 * Search vendors by district
 */
export const searchVendorsByDistrict = async (district: string): Promise<VendorProfile[]> => {
    try {
        const vendorsRef = collection(db, 'vendors');
        const q = query(
            vendorsRef,
            where('companyInfo.district', '==', district),
            where('status', '==', 'ACTIVE')
        );
        const querySnapshot = await getDocs(q);

        const vendors: VendorProfile[] = [];
        querySnapshot.forEach((doc) => {
            vendors.push(doc.data() as VendorProfile);
        });

        return vendors;
    } catch (error: any) {
        console.error('Error searching vendors:', error);
        throw new Error('Failed to search vendors');
    }
};
