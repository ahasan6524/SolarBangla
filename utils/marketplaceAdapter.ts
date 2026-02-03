// Marketplace Adapter
// Temporary adapter to convert VendorProfile to MarketOffer format
// This bridges the gap between the new Firebase vendor structure and the existing UI

import { VendorProfile, MarketOffer, OfferType } from '../types';

/**
 * Convert Firebase VendorProfile to MarketOffer for marketplace display
 */
export const vendorToMarketOffer = (vendor: VendorProfile, systemSize: number): MarketOffer => {
    const totalPrice = vendor.pricing.pricePerWatt * systemSize * 1000;

    return {
        id: vendor.vendorId,
        offerId: vendor.vendorId,
        name: vendor.companyInfo.name,
        licenseNumber: vendor.companyInfo.licenseNumber,
        rating: vendor.rating.average,
        reviews: vendor.rating.totalReviews,
        location: vendor.companyInfo.district,
        verified: vendor.verified,
        pricePerWatt: vendor.pricing.pricePerWatt,
        imageUrl: vendor.companyInfo.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(vendor.companyInfo.name)}&background=random&color=fff`,
        badges: vendor.badges,
        type: OfferType.PARTNER_TURNKEY,
        totalPrice,
        systemSize,
        panelBrand: 'Longi Hi-MO 6', // Default values - you can extend VendorProfile to include these
        inverterBrand: 'Huawei Sun2000',
        efficiency: 21.5,
        warrantyYears: 20,
        features: vendor.services.map(s => s.charAt(0).toUpperCase() + s.slice(1)),
        installationIncluded: vendor.services.includes('installation'),
        productImages: [],
        description: `Verified solar installer in ${vendor.companyInfo.district}`,
        matchScore: calculateMatchScore(vendor, systemSize),
        lastUpdated: 'Just now'
    };
};

/**
 * Calculate AI match score based on vendor attributes
 */
const calculateMatchScore = (vendor: VendorProfile, systemSize: number): number => {
    let score = 70; // Base score

    // Good rating
    if (vendor.rating.average >= 4.5) score += 10;
    if (vendor.rating.average >= 4.8) score += 5;

    // Verified vendor
    if (vendor.verified) score += 10;

    // Has reviews
    if (vendor.rating.totalReviews > 10) score += 5;

    // Competitive pricing (under 65k/watt)
    if (vendor.pricing.pricePerWatt < 65000) score += 5;

    return Math.min(score, 100);
};
