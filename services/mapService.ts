declare global {
    interface Window {
        google: any;
    }
}

/**
 * Map Service
 * Utilities for Google Maps integration and Geocoding
 */

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

export interface Coordinates {
    lat: number;
    lng: number;
}

/**
 * Get the user's current coordinates using the browser's Geolocation API
 */
export const getCurrentLocation = (): Promise<Coordinates> => {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by your browser'));
        } else {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                    });
                },
                (error) => {
                    reject(error);
                }
            );
        }
    });
};

/**
 * Get address from coordinates (Reverse Geocoding)
 * @param lat Latitude
 * @param lng Longitude
 */
export const getAddressFromCoords = async (lat: number, lng: number): Promise<string> => {
    if (!API_KEY) {
        console.warn('Google Maps API Key is missing');
        return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }

    try {
        const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${API_KEY}`
        );
        const data = await response.json();
        if (data.status === 'OK' && data.results.length > 0) {
            return data.results[0].formatted_address;
        }
        return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } catch (error) {
        console.error('Error reverse geocoding:', error);
        return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
};

/**
 * Load Google Maps Script
 * (Useful for components that need the full Google Maps API)
 */
export const loadGoogleMapsScript = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        if (window.google && window.google.maps) {
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&libraries=places`;
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = (err) => reject(err);
        document.head.appendChild(script);
    });
};
