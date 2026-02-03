/**
 * Weather Service
 * Fetches real-time weather and solar data using OpenWeatherMap API
 */

const API_KEY = "AIzaSyAHHehqm1vpDgVzDv45lufEHBI0vc42FMw";
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export interface WeatherData {
    temp: number;
    condition: string;
    cloudCover: number; // Percentage
    uvIndex: number;
    description: string;
    humidity: number;
    windSpeed: number;
}

/**
 * Fetch current weather for a specific lat/lon
 * @param lat Latitude
 * @param lon Longitude
 */
export const fetchCurrentWeather = async (lat: number, lon: number): Promise<WeatherData> => {
    if (!API_KEY) {
        throw new Error('OpenWeather API Key is missing. Please add VITE_OPENWEATHER_API_KEY to your .env file.');
    }

    try {
        // Current weather call
        const response = await fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        if (!response.ok) throw new Error('Failed to fetch weather data');

        const data = await response.json();

        // UV Index call (One Call API requires separate subscription usually, 
        // but we can try to get it or default if not available)
        // For simplicity, we'll suggest using a specific UV index if available or calculate based on cloud cover

        return {
            temp: data.main.temp,
            condition: data.weather[0].main,
            cloudCover: data.clouds.all,
            uvIndex: 0, // Default to 0, or fetch from One Call API if user has access
            description: data.weather[0].description,
            humidity: data.main.humidity,
            windSpeed: data.wind.speed
        };
    } catch (error) {
        console.error('Error fetching weather:', error);
        throw error;
    }
};

/**
 * Estimate solar production efficiency based on cloud cover
 * @param cloudCover Percentage of cloud cover (0-100)
 * @returns Efficiency factor (0.0 to 1.0)
 */
export const calculateSolarEfficiency = (cloudCover: number): number => {
    // Rough estimate: Clear sky = 100%, Overcast = 10-25%
    if (cloudCover < 10) return 1.0;
    if (cloudCover < 30) return 0.8;
    if (cloudCover < 60) return 0.5;
    if (cloudCover < 90) return 0.25;
    return 0.15;
};
