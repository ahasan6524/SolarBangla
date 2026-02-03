
import { MarketOffer, OfferType, UserProfile, SavedCalculation, SolarCalculationInput, SolarCalculationResult } from '../types';

// --- MOCK DATABASE STATE ---

let MOCK_USERS: UserProfile[] = [
  { uid: 'admin-1', email: 'admin@solarbangla.com', displayName: 'System Admin', role: 'ADMIN' },
  { uid: 'user-1', email: 'user@example.com', displayName: 'Rahim Ahmed', role: 'USER', phone: '01711000000', address: 'House 12, Road 5, Dhanmondi', district: 'Dhaka' }
];

let MOCK_VENDORS: MarketOffer[] = [
  {
    id: '1',
    name: 'Green Energy BD',
    location: 'Dhaka',
    rating: 4.9,
    reviews: 128,
    badges: ['Top Rated', 'IDCOL Partner'],
    offerId: 'OFF-1000',
    type: OfferType.PARTNER_TURNKEY,
    pricePerWatt: 68000,
    totalPrice: 0, // Calculated dynamically
    systemSize: 0,
    verified: true,
    licenseNumber: 'SREDA-LIC-100',
    panelBrand: 'Longi Hi-MO 6',
    inverterBrand: 'Huawei Sun2000',
    efficiency: 21.5,
    warrantyYears: 20,
    installationIncluded: true,
    features: ['Full Installation', 'Net Metering Processing', '3 Years Free Maintenance'],
    productImages: [],
    description: 'Official partner offer.',
    matchScore: 95,
    lastUpdated: 'Just now',
    imageUrl: 'https://images.unsplash.com/photo-1548613053-220e3994384a?auto=format&fit=crop&q=80&w=200&h=200'
  }
];

let MOCK_USER_DATA: Record<string, SavedCalculation[]> = {
    'user-1': []
};

// --- AUTH SERVICES ---

export const login = async (email: string, password: string): Promise<UserProfile> => {
  await new Promise(resolve => setTimeout(resolve, 800)); // Network delay
  
  // Simple mock auth
  const user = MOCK_USERS.find(u => u.email === email);
  if (user) return user;
  
  // Explicit Admin backdoor for demo
  if (email === 'admin' && password === 'admin') {
      return MOCK_USERS[0];
  }
  
  throw new Error("Invalid credentials");
};

export const loginWithGoogle = async (): Promise<UserProfile> => {
    await new Promise(resolve => setTimeout(resolve, 1200)); // Simulate OAuth popup delay
    
    // Simulate a Google User response
    const googleUser: UserProfile = {
        uid: `google-${Date.now()}`,
        email: 'google_user@gmail.com',
        displayName: 'Google User',
        role: 'USER',
        phone: '', // Google might not return phone, usually requires a second step
        address: '',
        district: 'Dhaka', // Default
        photoURL: 'https://lh3.googleusercontent.com/a/default-user=s96-c'
    };
    
    // Check if user exists, else add
    const existing = MOCK_USERS.find(u => u.email === googleUser.email);
    if (existing) return existing;
    
    MOCK_USERS.push(googleUser);
    return googleUser;
};

export const register = async (
    email: string, 
    password: string, 
    name: string,
    phone: string,
    address: string,
    district: string
): Promise<UserProfile> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const newUser: UserProfile = {
        uid: `user-${Date.now()}`,
        email,
        displayName: name,
        role: 'USER',
        phone,
        address,
        district
    };
    MOCK_USERS.push(newUser);
    return newUser;
};

// --- DATABASE SERVICES (ADMIN) ---

export const addVendor = async (vendorData: Partial<MarketOffer>): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const newVendor: MarketOffer = {
        ...vendorData,
        id: `V-${Date.now()}`,
        offerId: `OFF-${Date.now()}`,
        verified: true,
        type: OfferType.PARTNER_TURNKEY,
        matchScore: 85, // Default score
        lastUpdated: 'Just now',
        totalPrice: 0, // Will be recalc on fetch
        systemSize: 0,
        // Defaults if missing
        rating: 5.0,
        reviews: 0,
        badges: ['New Seller'],
        features: vendorData.features || ['Standard Installation'],
        productImages: [],
        description: vendorData.description || 'New vendor listing'
    } as MarketOffer;
    
    MOCK_VENDORS.push(newVendor);
};

export const getCustomers = async (): Promise<UserProfile[]> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return MOCK_USERS.filter(u => u.role === 'USER');
};

// --- DATABASE SERVICES (USER) ---

export const saveUserCalculation = async (uid: string, input: SolarCalculationInput, result: SolarCalculationResult) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    if (!MOCK_USER_DATA[uid]) MOCK_USER_DATA[uid] = [];
    
    MOCK_USER_DATA[uid].push({
        id: `CALC-${Date.now()}`,
        date: new Date().toISOString(),
        input,
        result
    });
};

export const getUserCalculations = async (uid: string): Promise<SavedCalculation[]> => {
    return MOCK_USER_DATA[uid] || [];
};

export const getRealtimeVendors = async (systemSizeKw: number): Promise<MarketOffer[]> => {
    // Return mock vendors adapted to the system size
    return MOCK_VENDORS.map(v => ({
        ...v,
        systemSize: systemSizeKw,
        totalPrice: v.pricePerWatt * systemSizeKw * 1000
    }));
};
