
import { SolarCalculationInput, SolarCalculationResult, Quote, CloudServiceHealth, MarketOffer, OfferType } from '../types';

/**
 * SIMULATED CLOUD FUNCTION: Solar Calculator
 * Trigger: HTTP Request
 */
export const invokeSolarCalculator = async (input: SolarCalculationInput): Promise<SolarCalculationResult> => {
  await new Promise(resolve => setTimeout(resolve, 800));

  const monthlyUnits = input.monthlyBill / 10.5;
  const dailyUnits = monthlyUnits / 30;
  const rawKw = dailyUnits / 4.2;
  const recommendedKw = Math.ceil(rawKw * 10) / 10;
  const roofNeededSqFt = recommendedKw * 100;

  const avgPricePerKw = 65000; 
  const estimatedPriceMin = recommendedKw * (avgPricePerKw * 0.9);
  const estimatedPriceMax = recommendedKw * (avgPricePerKw * 1.1);

  const principal = estimatedPriceMin;
  const rate = 9 / 12 / 100;
  const tenureMonths = 60;
  const monthlyEMI = (principal * rate * Math.pow(1 + rate, tenureMonths)) / (Math.pow(1 + rate, tenureMonths) - 1);

  const paybackPeriod = estimatedPriceMin / (input.monthlyBill * 0.8 * 12);

  return {
    recommendedKw,
    dailyUnits: Math.round(dailyUnits),
    roofNeededSqFt: Math.round(roofNeededSqFt),
    estimatedPriceMin: Math.round(estimatedPriceMin),
    estimatedPriceMax: Math.round(estimatedPriceMax),
    monthlyEMI: Math.round(monthlyEMI),
    paybackPeriod: parseFloat(paybackPeriod.toFixed(1))
  };
};

/**
 * SIMULATED CLOUD FUNCTION: Fetch Market Offers
 * Aggregates data from internal DB and external "scraped" sources
 */
export const fetchMarketOffers = async (systemSizeKw: number): Promise<MarketOffer[]> => {
    // Simulate network delay for aggregation
    await new Promise(resolve => setTimeout(resolve, 800));

    // AI MATCHING ALGORITHM
    // Calculates a 0-100 score based on Value, Quality, and Reliability
    const calculateAiScore = (pricePerWatt: number, efficiency: number, warranty: number, isTurnkey: boolean, brand: string) => {
        let score = 0;
        
        // 1. Value Score (35%) - Target price 50k-65k
        const priceScore = pricePerWatt < 55000 ? 35 : (pricePerWatt < 70000 ? 25 : 15);
        score += priceScore;

        // 2. Technology Score (25%) - Efficiency > 20%
        const techScore = efficiency > 21.5 ? 25 : (efficiency > 20 ? 15 : 5);
        score += techScore;

        // 3. Reliability Score (25%) - Warranty & Service
        const warrantyScore = warranty >= 20 ? 25 : (warranty >= 10 ? 15 : 5);
        score += warrantyScore;

        // 4. Brand Tier Score (15%)
        const tier1Brands = ['Longi', 'Trina', 'Jinko', 'JA Solar', 'Canadian Solar'];
        const isTier1 = tier1Brands.some(t => brand.includes(t));
        if (isTier1) score += 15;

        // Bonus for Full Service (Turnkey) - Makes life easier for customer
        if (isTurnkey) score += 5; 

        return Math.min(99, Math.max(60, score));
    };

    // Internal Partner Offers (Turnkey Solutions)
    const partners = [
        { id: '1', name: 'Green Energy BD', location: 'Dhaka', rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1548613053-220e3994384a?auto=format&fit=crop&q=80&w=200&h=200', reviews: 128, badges: ['Top Rated', 'IDCOL Partner'] },
        { id: '2', name: 'Solar Power Chittagong', location: 'Chittagong', rating: 4.6, imageUrl: 'https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&q=80&w=200&h=200', reviews: 85, badges: ['Fast Installer'] },
        { id: '3', name: 'Rahimafrooz Renewable', location: 'Dhaka', rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1508514177221-188b1cf2f24f?auto=format&fit=crop&q=80&w=200&h=200', reviews: 256, badges: ['Premium Partner', '25yr Warranty'] },
    ];

    const partnerOffers: MarketOffer[] = partners.map((inst, index) => {
        const basePrice = 68000; 
        const variance = (Math.random() * 0.1) - 0.05;
        const finalPricePerWatt = Math.round(basePrice * (1 + variance));
        const efficiency = 21.0 + (Math.random() * 1.5);
        const warranty = 20;
        const panelBrand = ['Longi Hi-MO 6', 'Trina Vertex S', 'JA Solar DeepBlue'][index];
        
        return {
            ...inst,
            offerId: `OFF-${1000 + index}`,
            type: OfferType.PARTNER_TURNKEY,
            pricePerWatt: finalPricePerWatt,
            totalPrice: finalPricePerWatt * systemSizeKw * 1000,
            systemSize: systemSizeKw,
            verified: true,
            licenseNumber: `SREDA-LIC-${100+index}`,
            
            panelBrand: panelBrand,
            inverterBrand: ['Huawei Sun2000', 'Growatt MID', 'Sungrow SG'][index],
            efficiency: parseFloat(efficiency.toFixed(1)),
            warrantyYears: warranty,
            
            installationIncluded: true,
            features: ['Full Installation', 'Net Metering Processing', '3 Years Free Maintenance', 'Remote Monitoring App'],
            
            matchScore: calculateAiScore(finalPricePerWatt, efficiency, warranty, true, panelBrand),
            lastUpdated: 'Just now',
            
            description: `Official partner offer. Includes comprehensive site survey, structure design, and SREDA approval processing.`,
            productImages: [
                'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=800',
                'https://images.unsplash.com/photo-1592833159057-65a2845730ca?auto=format&fit=crop&q=80&w=800'
            ]
        };
    });

    // Real External Vendors (Simulated Scraper Data)
    // Updated with VALID Category Links for Bangladesh
    const externalVendors = [
        { 
            name: 'Star Tech', 
            // Valid Solar Category Link
            url: 'https://www.startech.com.bd/component/solar-panel', 
            img: 'https://www.startech.com.bd/image/catalog/logo.png',
            basePrice: 52000,
            panelBrand: 'Longi / Jinko'
        },
        { 
            name: 'TechLand BD', 
            // Valid Solar Component Link
            url: 'https://www.techland.com.bd/component/solar-component', 
            img: 'https://www.techland.com.bd/image/catalog/logo.png',
            basePrice: 51500,
            panelBrand: 'Trina / JA'
        },
        {
            name: 'Ryans Computers',
            // Valid Solar Category Link
            url: 'https://ryans.com/category/office-equipment-solar-power',
            img: 'https://ryans.com/assets/images/ryans-logo.svg',
            basePrice: 53000,
            panelBrand: 'Generic Tier-1'
        },
        { 
            name: 'BD Shop', 
            // Valid Solar Search/Category
            url: 'https://www.bdshop.com/electronics/solar', 
            img: 'https://www.bdshop.com/pub/media/logo/stores/1/BDSHOP-Logo-2022.png',
            basePrice: 49000,
            panelBrand: 'Rahimafrooz / Loom'
        },
        { 
            name: 'Daraz BD', 
            // Valid Search Query
            url: 'https://www.daraz.com.bd/catalog/?q=solar+panel', 
            img: 'https://icms-image.slatic.net/images/ims-web/e6ac6883-1158-4663-bda4-3ed014886855.png',
            basePrice: 48000,
            panelBrand: 'Mixed Brands'
        }
    ];

    const externalOffers: MarketOffer[] = externalVendors.map((vendor, index) => {
        const finalPricePerWatt = Math.round(vendor.basePrice * (1 + (Math.random() * 0.05)));
        const efficiency = 19.5 + (Math.random() * 2);
        const warranty = 10 + Math.floor(Math.random() * 5); // Usually lower for parts only

        return {
            id: `EXT-${index}`,
            name: vendor.name,
            location: 'Online Store',
            licenseNumber: 'N/A',
            rating: 4.0 + (Math.random() * 0.8),
            reviews: 10 + Math.floor(Math.random() * 50),
            verified: false,
            pricePerWatt: finalPricePerWatt,
            imageUrl: vendor.img, 
            badges: ['Best Price', 'Equipment Only'],
            
            offerId: `EXT-OFF-${index}`,
            type: OfferType.EXTERNAL_WEB,
            sourceUrl: vendor.url,
            
            totalPrice: finalPricePerWatt * systemSizeKw * 1000,
            systemSize: systemSizeKw,
            
            panelBrand: vendor.panelBrand,
            inverterBrand: 'Standard String Inverter',
            efficiency: parseFloat(efficiency.toFixed(1)),
            warrantyYears: warranty,
            
            installationIncluded: false,
            features: ['Panel Delivery', 'Inverter Delivery', 'No Installation'],
            
            matchScore: calculateAiScore(finalPricePerWatt, efficiency, warranty, false, vendor.panelBrand),
            lastUpdated: '1 hour ago',
            
            description: `Live price detected on ${vendor.name}. This is usually for the equipment only (Panels/Inverters). Installation, cabling, and mounting structure are charged separately.`,
            productImages: []
        };
    });

    return [...partnerOffers, ...externalOffers].sort((a, b) => b.matchScore - a.matchScore);
};

export const fetchFlaggedQuotes = async (): Promise<Quote[]> => {
    return [
        { id: 'Q-9921', installerId: 'INS-04', systemSizeKw: 5, priceTotal: 150000, date: '2024-02-26', status: 'FLAGGED_OUTLIER' },
        { id: 'Q-9925', installerId: 'INS-02', systemSizeKw: 3, priceTotal: 400000, date: '2024-02-27', status: 'FLAGGED_OUTLIER' },
    ];
};

export const fetchSystemHealth = async (): Promise<CloudServiceHealth[]> => {
    return [
        { service: 'AWS Lambda (Calc)', status: 'HEALTHY', latency: '240ms' },
        { service: 'EventBridge (Cron)', status: 'HEALTHY', latency: 'N/A' },
        { service: 'DynamoDB', status: 'HEALTHY', latency: '12ms' },
        { service: 'AWS IoT Core', status: 'HEALTHY', latency: '45ms' },
        { service: 'S3 Standard', status: 'HEALTHY', latency: '80ms' },
    ];
};
