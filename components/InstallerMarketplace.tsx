
import React, { useState, useEffect } from 'react';
import { Star, ShieldCheck, RefreshCw, Zap, TrendingDown, Clock, X, CheckCircle, ArrowRight, Filter, SortAsc, LayoutGrid, Award, ShoppingCart, ExternalLink, Info, AlertTriangle, Brain, MapPin } from 'lucide-react';
import { MarketOffer, OfferType } from '../types';
import { getActiveVendors } from '../services/firebase';
import { vendorToMarketOffer } from '../utils/marketplaceAdapter';

interface InstallerMarketplaceProps {
    initialSystemSize?: number;
}

const MAP_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const InstallerMarketplace: React.FC<InstallerMarketplaceProps> = ({ initialSystemSize = 5 }) => {
    const [systemSize, setSystemSize] = useState(initialSystemSize);
    const [offers, setOffers] = useState<MarketOffer[]>([]);
    const [loading, setLoading] = useState(false);
    const [filterType, setFilterType] = useState<'ALL' | 'TURNKEY' | 'PARTS'>('ALL');
    const [viewMode, setViewMode] = useState<'GRID' | 'MAP'>('GRID');

    // Modal for Details
    const [selectedOffer, setSelectedOffer] = useState<MarketOffer | null>(null);

    // Derived Stats
    const calculatedFairPrice = systemSize * 65000; // 65k/kw baseline
    const lowestPrice = offers.length > 0 ? Math.min(...offers.map(o => o.totalPrice)) : 0;

    const loadMarketData = async () => {
        setLoading(true);
        try {
            const vendors = await getActiveVendors();
            const marketOffers = vendors.map(v => vendorToMarketOffer(v, systemSize));
            setOffers(marketOffers);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMarketData();
    }, [systemSize]);

    useEffect(() => {
        if (initialSystemSize) setSystemSize(initialSystemSize);
    }, [initialSystemSize]);

    const filteredOffers = offers.filter(o => {
        if (filterType === 'TURNKEY') return o.type === OfferType.PARTNER_TURNKEY;
        if (filterType === 'PARTS') return o.type === OfferType.EXTERNAL_WEB;
        return true;
    });

    return (
        <div className="space-y-8 pb-20">

            {/* Header & Calculator Context */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-5">
                    <Zap size={200} />
                </div>

                <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-2 text-emerald-400 font-bold mb-2">
                            <TrendingDown size={20} />
                            <span className="uppercase tracking-wider text-sm">Real-time Price Intelligence</span>
                        </div>
                        <h2 className="text-3xl font-bold mb-4">Market Pricing for {systemSize}kW System</h2>
                        <p className="text-slate-300 max-w-xl">
                            We've aggregated quotes from verified partners and <strong>scraped real-time data from top Bangladeshi e-commerce sites</strong> to give you a transparent view of the market.
                        </p>

                        <div className="flex items-center gap-4 mt-6">
                            <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-2 border border-white/10">
                                <span className="block text-xs text-slate-400 uppercase">Fair Price Benchmark</span>
                                <span className="text-xl font-bold text-white">৳{(calculatedFairPrice / 1000).toFixed(0)}k</span>
                            </div>
                            <div className="bg-emerald-500/20 backdrop-blur-md rounded-xl px-4 py-2 border border-emerald-500/30">
                                <span className="block text-xs text-emerald-200 uppercase">Lowest Online Price</span>
                                <span className="text-xl font-bold text-emerald-400">৳{(lowestPrice / 1000).toFixed(0)}k</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white/5 rounded-2xl p-6 border border-white/10 backdrop-blur-sm">
                        <label className="block text-xs text-slate-400 uppercase font-bold mb-2">Change System Size</label>
                        <select
                            value={systemSize}
                            onChange={(e) => setSystemSize(Number(e.target.value))}
                            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                        >
                            <option value="3">3 kW (Small Home)</option>
                            <option value="5">5 kW (Medium Home)</option>
                            <option value="8">8 kW (Large Home)</option>
                            <option value="10">10 kW (Commercial/Villa)</option>
                        </select>
                        <button
                            onClick={loadMarketData}
                            disabled={loading}
                            className="w-full mt-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                        >
                            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Scan Markets
                        </button>
                    </div>
                </div>
            </div>
            {/* Controls */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200">
                    <button
                        onClick={() => setViewMode('GRID')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === 'GRID' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        <LayoutGrid size={16} />
                    </button>
                    <button
                        onClick={() => setViewMode('MAP')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === 'MAP' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        <MapPin size={16} />
                    </button>
                </div>
                <div className="text-sm text-slate-500 italic flex items-center gap-1">
                    <Clock size={14} /> Prices updated: Just now
                </div>
            </div>

            {viewMode === 'MAP' ? (
                <div className="bg-slate-100 rounded-3xl h-[600px] relative overflow-hidden flex items-center justify-center border-2 border-dashed border-slate-200">
                    {!MAP_API_KEY ? (
                        <div className="text-center p-8 bg-white/50 backdrop-blur-md rounded-2xl shadow-xl border border-white">
                            <AlertTriangle size={48} className="text-amber-500 mx-auto mb-4" />
                            <h3 className="text-slate-900 font-bold text-xl">Maps Key Missing</h3>
                            <p className="text-slate-600 max-w-xs mx-auto mt-2">To use the interactive map, please add your <strong>VITE_GOOGLE_MAPS_API_KEY</strong> to the <code>.env.local</code> file.</p>
                            <a href="https://console.cloud.google.com/google/maps-apis/overview" target="_blank" rel="noreferrer" className="mt-6 inline-block bg-slate-900 text-white px-6 py-2 rounded-xl font-bold">Get a Free Key</a>
                        </div>
                    ) : (
                        <div className="text-center">
                            <MapPin size={48} className="text-slate-400 mx-auto mb-4 animate-bounce" />
                            <h3 className="text-slate-900 font-bold text-xl">Interactive Vendor Map</h3>
                            <p className="text-slate-500 max-w-xs mx-auto mt-2">Connecting to Google Maps API to visualize {filteredOffers.length} vendors near your location...</p>
                            <button className="mt-6 bg-slate-900 text-white px-6 py-2 rounded-xl font-bold">Initialize Map</button>
                        </div>
                    )}
                    {/* Simulated Markers */}
                    <div className="absolute top-1/4 left-1/3 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
                    <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
                    <div className="absolute top-2/3 left-1/4 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {loading ? (
                        <div className="py-20 text-center">
                            <RefreshCw className="animate-spin mx-auto text-emerald-600 mb-4" size={40} />
                            <p className="text-slate-500">Retrieving data from Firebase & External Sources...</p>
                        </div>
                    ) : (
                        filteredOffers.map((offer) => (
                            <div key={offer.offerId} className={`bg-white rounded-xl p-6 shadow-sm border hover:shadow-lg transition-all relative overflow-hidden ${offer.type === OfferType.PARTNER_TURNKEY ? 'border-emerald-100' : 'border-slate-100'}`}>
                                {/* AI Match Badge */}
                                <div className="absolute top-0 right-0 bg-slate-900 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl z-10 flex items-center gap-1">
                                    <Brain size={10} className="text-emerald-400" />
                                    AI Match: {offer.matchScore}/100
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center mt-2">
                                    {/* Image & Provider */}
                                    <div className="md:col-span-3 flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-full bg-white overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center relative">
                                            {/* Fallback for image if logo fails */}
                                            <img
                                                src={offer.imageUrl}
                                                alt={offer.name}
                                                className="w-full h-full object-contain p-2"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${offer.name}&background=random&color=fff`;
                                                }}
                                            />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900">{offer.name}</h3>
                                            <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                                                {offer.type === OfferType.PARTNER_TURNKEY ? (
                                                    <span className="flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">
                                                        <ShieldCheck size={10} /> Verified Partner
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-1 text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full font-bold">
                                                        <ExternalLink size={10} /> Online Store
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Details */}
                                    <div className="md:col-span-5">
                                        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                                            <div>
                                                <span className="text-slate-400 text-xs">Components</span>
                                                <div className="font-medium text-slate-700 truncate" title={`${offer.panelBrand} + ${offer.inverterBrand}`}>{offer.panelBrand}</div>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 text-xs">Efficiency</span>
                                                <div className="font-medium text-slate-700">{offer.efficiency}%</div>
                                            </div>
                                            <div className="col-span-2 mt-2">
                                                <span className="text-slate-400 text-xs">Key Features</span>
                                                <div className="flex flex-wrap gap-2 mt-1">
                                                    {offer.features.slice(0, 3).map((f, i) => (
                                                        <span key={i} className="text-[10px] bg-slate-50 text-slate-600 px-2 py-1 rounded border border-slate-100">{f}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Price & Action */}
                                    <div className="md:col-span-4 flex flex-col items-end text-right pl-6 border-l border-slate-100">
                                        <div className="mb-4">
                                            <div className="text-3xl font-bold text-slate-800">৳{(offer.totalPrice / 1000).toFixed(0)}k</div>
                                            <div className="text-xs text-slate-400 flex items-center justify-end gap-1">
                                                <span>৳{offer.pricePerWatt}/watt</span>
                                                {offer.totalPrice < calculatedFairPrice && (
                                                    <span className="text-emerald-500 font-bold bg-emerald-50 px-1 rounded">
                                                        Save {(100 - (offer.totalPrice / calculatedFairPrice) * 100).toFixed(0)}%
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex gap-3 w-full">
                                            <button
                                                onClick={() => setSelectedOffer(offer)}
                                                className="flex-1 bg-white border border-slate-200 text-slate-700 font-bold py-2.5 rounded-lg text-sm hover:bg-slate-50 transition-colors"
                                            >
                                                Analyze
                                            </button>
                                            {offer.type === OfferType.PARTNER_TURNKEY ? (
                                                <button className="flex-1 bg-slate-900 text-white font-bold py-2.5 rounded-lg text-sm hover:bg-slate-800 transition-colors shadow-lg">
                                                    Request Quote
                                                </button>
                                            ) : (
                                                <a
                                                    href={offer.sourceUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="flex-1 bg-blue-600 text-white font-bold py-2.5 rounded-lg text-sm hover:bg-blue-700 transition-colors shadow-lg flex items-center justify-center gap-1"
                                                >
                                                    View on {offer.name.split(' ')[0]} <ExternalLink size={14} />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )
            }

            {/* Disclaimer */}
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex gap-3 text-sm text-amber-800">
                <AlertTriangle className="shrink-0" size={20} />
                <p>
                    <strong>Price Disclaimer:</strong> "Online Store" prices are aggregated from public category pages (Star Tech, TechLand, etc.). Prices on their websites may vary based on stock and specific component selection. These are estimates for equipment only.
                </p>
            </div>

            {/* Details Modal */}
            {
                selectedOffer && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden relative flex flex-col max-h-[90vh]">
                            <button onClick={() => setSelectedOffer(null)} className="absolute top-4 right-4 z-10 p-2 bg-white/80 rounded-full hover:bg-slate-100"><X size={20} /></button>

                            <div className="p-8 overflow-y-auto">
                                <div className="flex items-center gap-4 mb-6">
                                    <img
                                        src={selectedOffer.imageUrl}
                                        className="w-16 h-16 rounded-full border border-slate-100 object-contain p-2"
                                        alt=""
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${selectedOffer.name}&background=random&color=fff`;
                                        }}
                                    />
                                    <div>
                                        <h3 className="text-2xl font-bold text-slate-900">{selectedOffer.name}</h3>
                                        <div className="text-sm text-slate-500">{selectedOffer.location} • {selectedOffer.licenseNumber}</div>
                                    </div>
                                    <div className="ml-auto text-right">
                                        <div className="text-xs text-slate-400 uppercase tracking-wide font-bold">AI Match Score</div>
                                        <div className="text-3xl font-black text-emerald-500">{selectedOffer.matchScore}</div>
                                    </div>
                                </div>

                                <div className="bg-slate-50 p-4 rounded-xl mb-8 border border-slate-100">
                                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-1"><Brain size={12} /> Why this match?</h4>
                                    <div className="space-y-2 text-sm text-slate-600">
                                        {selectedOffer.pricePerWatt < 60000 && (
                                            <div className="flex items-center gap-2"><CheckCircle size={14} className="text-emerald-500" /> <strong>Great Price:</strong> Under 60k/kW is excellent value.</div>
                                        )}
                                        {selectedOffer.efficiency > 20 && (
                                            <div className="flex items-center gap-2"><CheckCircle size={14} className="text-emerald-500" /> <strong>High Efficiency:</strong> Panels exceed 20% efficiency.</div>
                                        )}
                                        {selectedOffer.warrantyYears >= 10 && (
                                            <div className="flex items-center gap-2"><CheckCircle size={14} className="text-emerald-500" /> <strong>Reliable:</strong> {selectedOffer.warrantyYears} year warranty included.</div>
                                        )}
                                        {['Longi', 'Trina', 'Jinko', 'JA'].some(b => selectedOffer.panelBrand.includes(b)) && (
                                            <div className="flex items-center gap-2"><CheckCircle size={14} className="text-emerald-500" /> <strong>Tier-1 Brand:</strong> Recognized global manufacturer.</div>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-8">
                                    <div className="bg-white border border-slate-200 p-4 rounded-xl">
                                        <span className="block text-xs text-slate-400 uppercase">System Cost</span>
                                        <span className="text-2xl font-bold text-slate-800">৳{selectedOffer.totalPrice.toLocaleString()}</span>
                                    </div>
                                    <div className="bg-white border border-slate-200 p-4 rounded-xl">
                                        <span className="block text-xs text-slate-400 uppercase">Per Watt</span>
                                        <span className="text-2xl font-bold text-slate-800">৳{selectedOffer.pricePerWatt}</span>
                                    </div>
                                </div>

                                <h4 className="font-bold text-slate-800 mb-3">Technical Specifications</h4>
                                <ul className="space-y-3 mb-8 text-sm text-slate-600">
                                    <li className="flex justify-between border-b border-slate-100 pb-2">
                                        <span>Solar Panels</span>
                                        <span className="font-semibold text-slate-900">{selectedOffer.panelBrand}</span>
                                    </li>
                                    <li className="flex justify-between border-b border-slate-100 pb-2">
                                        <span>Inverter</span>
                                        <span className="font-semibold text-slate-900">{selectedOffer.inverterBrand}</span>
                                    </li>
                                    <li className="flex justify-between border-b border-slate-100 pb-2">
                                        <span>System Efficiency</span>
                                        <span className="font-semibold text-slate-900">{selectedOffer.efficiency.toFixed(1)}%</span>
                                    </li>
                                    <li className="flex justify-between border-b border-slate-100 pb-2">
                                        <span>Warranty</span>
                                        <span className="font-semibold text-slate-900">{selectedOffer.warrantyYears} Years</span>
                                    </li>
                                </ul>

                                {selectedOffer.type === OfferType.PARTNER_TURNKEY ? (
                                    <button className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-colors shadow-xl">
                                        Contact Partner for Site Visit
                                    </button>
                                ) : (
                                    <div className="text-center">
                                        <a href={selectedOffer.sourceUrl} target="_blank" rel="noreferrer" className="w-full inline-flex justify-center items-center gap-2 bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition-colors shadow-xl">
                                            View Prices on {selectedOffer.name} <ExternalLink size={16} />
                                        </a>
                                        <p className="text-xs text-slate-400 mt-4">You will be redirected to {selectedOffer.name} to view current stock.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default InstallerMarketplace;
