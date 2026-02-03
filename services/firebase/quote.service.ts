// Firebase Quote Service
// Manages quote requests between users and vendors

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
import { QuoteRequest } from '../../types';
import { addUserQuoteReference } from './user.service';

/**
 * Create a new quote request
 */
export const createQuoteRequest = async (
    quoteData: Omit<QuoteRequest, 'quoteId' | 'timestamp'>
): Promise<string> => {
    try {
        const quoteRef = doc(collection(db, 'quotes'));
        const quoteId = quoteRef.id;

        const quote: QuoteRequest = {
            ...quoteData,
            quoteId,
            timestamp: Timestamp.now()
        };

        await setDoc(quoteRef, quote);

        // Also add reference to user's subcollection
        await addUserQuoteReference(
            quoteData.userId,
            quoteId,
            quoteData.vendorId,
            'Vendor Name', // You might want to fetch this
            quoteData.status
        );

        return quoteId;
    } catch (error: any) {
        console.error('Error creating quote request:', error);
        throw new Error('Failed to create quote request');
    }
};

/**
 * Get quote by ID
 */
export const getQuote = async (quoteId: string): Promise<QuoteRequest | null> => {
    try {
        const quoteRef = doc(db, 'quotes', quoteId);
        const quoteSnap = await getDoc(quoteRef);

        if (quoteSnap.exists()) {
            return quoteSnap.data() as QuoteRequest;
        }
        return null;
    } catch (error: any) {
        console.error('Error getting quote:', error);
        throw new Error('Failed to get quote');
    }
};

/**
 * Update quote status
 */
export const updateQuoteStatus = async (
    quoteId: string,
    status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED',
    notes?: string
): Promise<void> => {
    try {
        const quoteRef = doc(db, 'quotes', quoteId);
        const updateData: any = {
            status,
            responseTimestamp: Timestamp.now()
        };

        if (notes) {
            updateData.notes = notes;
        }

        await updateDoc(quoteRef, updateData);
    } catch (error: any) {
        console.error('Error updating quote status:', error);
        throw new Error('Failed to update quote status');
    }
};

/**
 * Get quotes by user ID
 */
export const getQuotesByUser = async (userId: string): Promise<QuoteRequest[]> => {
    try {
        const quotesRef = collection(db, 'quotes');
        const q = query(
            quotesRef,
            where('userId', '==', userId),
            orderBy('timestamp', 'desc')
        );
        const querySnapshot = await getDocs(q);

        const quotes: QuoteRequest[] = [];
        querySnapshot.forEach((doc) => {
            quotes.push(doc.data() as QuoteRequest);
        });

        return quotes;
    } catch (error: any) {
        console.error('Error getting quotes by user:', error);
        throw new Error('Failed to get quotes by user');
    }
};

/**
 * Get quotes by vendor ID
 */
export const getQuotesByVendor = async (vendorId: string): Promise<QuoteRequest[]> => {
    try {
        const quotesRef = collection(db, 'quotes');
        const q = query(
            quotesRef,
            where('vendorId', '==', vendorId),
            orderBy('timestamp', 'desc')
        );
        const querySnapshot = await getDocs(q);

        const quotes: QuoteRequest[] = [];
        querySnapshot.forEach((doc) => {
            quotes.push(doc.data() as QuoteRequest);
        });

        return quotes;
    } catch (error: any) {
        console.error('Error getting quotes by vendor:', error);
        throw new Error('Failed to get quotes by vendor');
    }
};

/**
 * Get all pending quotes (admin only)
 */
export const getPendingQuotes = async (): Promise<QuoteRequest[]> => {
    try {
        const quotesRef = collection(db, 'quotes');
        const q = query(
            quotesRef,
            where('status', '==', 'PENDING'),
            orderBy('timestamp', 'desc')
        );
        const querySnapshot = await getDocs(q);

        const quotes: QuoteRequest[] = [];
        querySnapshot.forEach((doc) => {
            quotes.push(doc.data() as QuoteRequest);
        });

        return quotes;
    } catch (error: any) {
        console.error('Error getting pending quotes:', error);
        throw new Error('Failed to get pending quotes');
    }
};

/**
 * Update quote price
 */
export const updateQuotePrice = async (
    quoteId: string,
    price: number
): Promise<void> => {
    try {
        const quoteRef = doc(db, 'quotes', quoteId);
        await updateDoc(quoteRef, {
            price,
            responseTimestamp: Timestamp.now()
        });
    } catch (error: any) {
        console.error('Error updating quote price:', error);
        throw new Error('Failed to update quote price');
    }
};
