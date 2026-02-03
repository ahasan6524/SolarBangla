import React, { useState, useEffect } from 'react';
import { Cloud, Sun, CloudRain, Wind, Thermometer, Zap } from 'lucide-react';
import { fetchCurrentWeather, WeatherData, calculateSolarEfficiency } from '../services/weatherService';
import { getCurrentLocation } from '../services/mapService';

const WEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

const WeatherWidget: React.FC = () => {
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadWeather = async () => {
            try {
                const coords = await getCurrentLocation();
                const data = await fetchCurrentWeather(coords.lat, coords.lng);
                setWeather(data);
            } catch (err) {
                console.error('Weather widget load failed:', err);
                setError('Location access required for live weather');
            } finally {
                setLoading(false);
            }
        };

        loadWeather();
    }, []);

    if (loading) {
        return (
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 h-48 animate-pulse flex items-center justify-center">
                <div className="text-white/50 text-sm italic">Detecting local solar potential...</div>
            </div>
        );
    }

    if (!WEATHER_API_KEY || error || !weather) {
        return (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-48 flex flex-col items-center justify-center text-center">
                <Sun className="text-slate-700 mb-2" size={32} />
                {!WEATHER_API_KEY ? (
                    <p className="text-amber-500 text-[10px] font-bold uppercase tracking-tight">Weather API Key Missing</p>
                ) : (
                    <p className="text-slate-500 text-xs italic">{error || 'Weather unavailable'}</p>
                )}
            </div>
        );
    }

    const efficiency = calculateSolarEfficiency(weather.cloudCover);
    const efficiencyColor = efficiency > 0.8 ? 'text-emerald-400' : efficiency > 0.4 ? 'text-amber-400' : 'text-slate-400';

    return (
        <div className="relative group bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 overflow-hidden transition-all hover:bg-slate-900/60 shadow-2xl">
            {/* Decorative Glow */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-colors"></div>

            <div className="flex justify-between items-start relative z-10">
                <div>
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest bg-emerald-400/10 px-2 py-1 rounded">Live Irradiance</span>
                    <h3 className="text-white font-bold text-lg mt-2">Local Solar Yield</h3>
                    <p className="text-slate-400 text-xs mt-1 capitalize">{weather.description}</p>
                </div>
                <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                    {weather.condition === 'Clear' ? (
                        <Sun className="text-amber-400 animate-spin-slow" size={28} />
                    ) : weather.condition === 'Clouds' ? (
                        <Cloud className="text-slate-300" size={28} />
                    ) : (
                        <CloudRain className="text-blue-400" size={28} />
                    )}
                </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center text-slate-300 border border-white/5">
                        <Zap size={18} />
                    </div>
                    <div>
                        <div className={`text-xl font-mono font-bold ${efficiencyColor}`}>{(efficiency * 100).toFixed(0)}%</div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase">Efficiency</div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center text-slate-300 border border-white/5">
                        <Thermometer size={18} />
                    </div>
                    <div>
                        <div className="text-xl font-mono font-bold text-white">{weather.temp.toFixed(0)}°C</div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase">Temp</div>
                    </div>
                </div>
            </div>

            <div className="mt-6 flex items-center justify-between text-[10px] text-slate-500 font-medium relative z-10 pt-4 border-t border-white/5">
                <div className="flex items-center gap-1">
                    <Wind size={12} /> {weather.windSpeed} m/s
                </div>
                <div>Humidity: {weather.humidity}%</div>
            </div>
        </div>
    );
};

export default WeatherWidget;
