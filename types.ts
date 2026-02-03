
export interface SolarCalculationInput {
  monthlyBill: number; // in BDT
  roofArea: number; // in sq ft
  location: string;
  isNetMetering: boolean;
}

export interface SolarCalculationResult {
  recommendedKw: number;
  dailyUnits: number;
  roofNeededSqFt: number;
  estimatedPriceMin: number;
  estimatedPriceMax: number;
  monthlyEMI: number;
  paybackPeriod: number;
  timestamp?: string; // Added for saved data
}

export interface Installer {
  id: string;
  name: string;
  licenseNumber: string;
  rating: number;
  reviews: number;
  location: string;
  verified: boolean; // Verified via Cloud Storage documents
  pricePerWatt: number;
  imageUrl: string;
  badges: string[]; // e.g., "Top Rated", "Fast Installer"
}

export enum OfferType {
  PARTNER_TURNKEY = 'PARTNER_TURNKEY', // Full service from our partners
  EXTERNAL_WEB = 'EXTERNAL_WEB' // Scraped/indexed from external sites
}

export interface MarketOffer extends Installer {
  offerId: string;
  type: OfferType;
  sourceUrl?: string; // For external web offers

  totalPrice: number;
  systemSize: number;

  // Technical Details
  panelBrand: string;
  inverterBrand: string;
  efficiency: number;
  warrantyYears: number;

  // Value Adds
  features: string[];
  installationIncluded: boolean;

  // Media
  productImages: string[];
  description: string;

  matchScore: number;
  lastUpdated: string;
}

export interface Quote {
  id: string;
  installerId: string;
  systemSizeKw: number;
  priceTotal: number;
  date: string;
  status: 'PENDING' | 'APPROVED' | 'FLAGGED_OUTLIER';
}

export interface CloudServiceHealth {
  service: string; // e.g., "Cloud Functions", "Firestore", "Pub/Sub"
  status: 'HEALTHY' | 'DEGRADED' | 'DOWN';
  latency: string;
}

export interface PriceTrendData {
  month: string;
  avgPrice: number;
  minPrice: number;
  maxPrice: number;
}

export enum AppView {
  HOME = 'HOME',
  CALCULATOR = 'CALCULATOR',
  MARKETPLACE = 'MARKETPLACE',
  FINANCING = 'FINANCING',
  DASHBOARD = 'DASHBOARD',
  ADMIN = 'ADMIN'
}

// --- AUTH & USER TYPES ---

export type UserRole = 'ADMIN' | 'USER' | 'VENDOR';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  phone?: string;
  address?: string;
  district?: string;
  photoURL?: string;
  createdAt?: any; // Firestore Timestamp
  updatedAt?: any; // Firestore Timestamp
}

export interface SavedCalculation {
  id: string;
  date: string;
  input: SolarCalculationInput;
  result: SolarCalculationResult;
}

// --- FIREBASE-SPECIFIC TYPES ---

// Vendor Profile (stored in vendors/{vendorId})
export interface VendorProfile {
  vendorId: string;
  companyInfo: {
    name: string;
    email: string;
    phone: string;
    address: string;
    district: string;
    licenseNumber: string;
    website?: string;
    logo?: string;
  };
  services: string[]; // e.g., ["installation", "maintenance", "consultation"]
  pricing: {
    pricePerWatt: number;
    installationFee?: number;
    maintenanceFee?: number;
  };
  rating: {
    average: number;
    totalReviews: number;
  };
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  verified: boolean;
  badges: string[];
  createdAt: any; // Firestore Timestamp
  updatedAt: any; // Firestore Timestamp
}

// Quote Request (stored in quotes/{quoteId})
export interface QuoteRequest {
  quoteId: string;
  userId: string;
  vendorId: string;
  systemSize: number; // in kW
  price: number; // in BDT
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';
  userDetails: {
    name: string;
    email: string;
    phone: string;
    location: string;
  };
  systemDetails: {
    recommendedKw: number;
    roofArea: number;
    monthlyBill: number;
  };
  timestamp: any; // Firestore Timestamp
  responseTimestamp?: any; // Firestore Timestamp
  notes?: string;
}

// Project (stored in projects/{projectId})
export interface ProjectData {
  projectId: string;
  userId: string;
  vendorId: string;
  quoteId: string;
  finalPrice: number;
  systemSize: number;
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  proofDocs: string[]; // Cloud Storage URLs
  timeline: {
    startDate?: any; // Firestore Timestamp
    completionDate?: any; // Firestore Timestamp
    estimatedCompletion?: any; // Firestore Timestamp
  };
  createdAt: any; // Firestore Timestamp
  updatedAt: any; // Firestore Timestamp
}

// Service (stored in services/{serviceType})
export interface ServiceData {
  serviceId: string;
  type: 'installation' | 'maintenance' | 'consultation' | 'repair';
  name: string;
  description: string;
  basePrice: number;
  priceUnit: string; // e.g., "per kW", "per visit", "hourly"
  availability: boolean;
  providers: string[]; // Array of vendorIds offering this service
  createdAt: any; // Firestore Timestamp
  updatedAt: any; // Firestore Timestamp
}

// Solar Estimate (stored in users/{uid}/solar_estimates/{estimateId})
export interface SolarEstimate {
  estimateId: string;
  input: SolarCalculationInput;
  result: SolarCalculationResult;
  createdAt: any; // Firestore Timestamp
}

// Quote Request Reference (stored in users/{uid}/quote_requests/{quoteId})
export interface UserQuoteReference {
  quoteId: string;
  vendorId: string;
  vendorName: string;
  status: string;
  createdAt: any; // Firestore Timestamp
}
