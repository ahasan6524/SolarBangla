// Firebase Service Management
// Manages available services (installation, maintenance, etc.)

import {
    doc,
    setDoc,
    getDoc,
    updateDoc,
    collection,
    query,
    where,
    getDocs,
    Timestamp,
    arrayUnion,
    arrayRemove
} from 'firebase/firestore';
import { db } from '../../config/firebase.config';
import { ServiceData } from '../../types';

/**
 * Create a new service
 */
export const createService = async (
    serviceData: Omit<ServiceData, 'serviceId' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
    try {
        const serviceRef = doc(collection(db, 'services'));
        const serviceId = serviceRef.id;

        const service: ServiceData = {
            ...serviceData,
            serviceId,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        };

        await setDoc(serviceRef, service);
        return serviceId;
    } catch (error: any) {
        console.error('Error creating service:', error);
        throw new Error('Failed to create service');
    }
};

/**
 * Get service by ID
 */
export const getService = async (serviceId: string): Promise<ServiceData | null> => {
    try {
        const serviceRef = doc(db, 'services', serviceId);
        const serviceSnap = await getDoc(serviceRef);

        if (serviceSnap.exists()) {
            return serviceSnap.data() as ServiceData;
        }
        return null;
    } catch (error: any) {
        console.error('Error getting service:', error);
        throw new Error('Failed to get service');
    }
};

/**
 * Update service
 */
export const updateService = async (
    serviceId: string,
    updates: Partial<ServiceData>
): Promise<void> => {
    try {
        const serviceRef = doc(db, 'services', serviceId);
        await updateDoc(serviceRef, {
            ...updates,
            updatedAt: Timestamp.now()
        });
    } catch (error: any) {
        console.error('Error updating service:', error);
        throw new Error('Failed to update service');
    }
};

/**
 * Get all available services
 */
export const getAvailableServices = async (): Promise<ServiceData[]> => {
    try {
        const servicesRef = collection(db, 'services');
        const q = query(servicesRef, where('availability', '==', true));
        const querySnapshot = await getDocs(q);

        const services: ServiceData[] = [];
        querySnapshot.forEach((doc) => {
            services.push(doc.data() as ServiceData);
        });

        return services;
    } catch (error: any) {
        console.error('Error getting available services:', error);
        throw new Error('Failed to get available services');
    }
};

/**
 * Get services by type
 */
export const getServicesByType = async (
    type: 'installation' | 'maintenance' | 'consultation' | 'repair'
): Promise<ServiceData[]> => {
    try {
        const servicesRef = collection(db, 'services');
        const q = query(servicesRef, where('type', '==', type));
        const querySnapshot = await getDocs(q);

        const services: ServiceData[] = [];
        querySnapshot.forEach((doc) => {
            services.push(doc.data() as ServiceData);
        });

        return services;
    } catch (error: any) {
        console.error('Error getting services by type:', error);
        throw new Error('Failed to get services by type');
    }
};

/**
 * Add vendor to service providers
 */
export const addServiceProvider = async (
    serviceId: string,
    vendorId: string
): Promise<void> => {
    try {
        const serviceRef = doc(db, 'services', serviceId);
        await updateDoc(serviceRef, {
            providers: arrayUnion(vendorId),
            updatedAt: Timestamp.now()
        });
    } catch (error: any) {
        console.error('Error adding service provider:', error);
        throw new Error('Failed to add service provider');
    }
};

/**
 * Remove vendor from service providers
 */
export const removeServiceProvider = async (
    serviceId: string,
    vendorId: string
): Promise<void> => {
    try {
        const serviceRef = doc(db, 'services', serviceId);
        await updateDoc(serviceRef, {
            providers: arrayRemove(vendorId),
            updatedAt: Timestamp.now()
        });
    } catch (error: any) {
        console.error('Error removing service provider:', error);
        throw new Error('Failed to remove service provider');
    }
};

/**
 * Toggle service availability
 */
export const toggleServiceAvailability = async (
    serviceId: string,
    availability: boolean
): Promise<void> => {
    try {
        await updateService(serviceId, { availability });
    } catch (error: any) {
        console.error('Error toggling service availability:', error);
        throw new Error('Failed to toggle service availability');
    }
};

/**
 * Get all services (admin only)
 */
export const getAllServices = async (): Promise<ServiceData[]> => {
    try {
        const servicesRef = collection(db, 'services');
        const querySnapshot = await getDocs(servicesRef);

        const services: ServiceData[] = [];
        querySnapshot.forEach((doc) => {
            services.push(doc.data() as ServiceData);
        });

        return services;
    } catch (error: any) {
        console.error('Error getting all services:', error);
        throw new Error('Failed to get all services');
    }
};
