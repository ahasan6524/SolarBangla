import React, { useEffect, useState } from 'react';
import { Activity, Server, AlertTriangle, ShieldAlert, Database, Cloud } from 'lucide-react';
import { Quote, CloudServiceHealth } from '../types';
import { fetchFlaggedQuotes, fetchSystemHealth } from '../services/cloudSimulator';

const AdminDashboard: React.FC = () => {
    const [outliers, setOutliers] = useState<Quote[]>([]);
    const [health, setHealth] = useState<CloudServiceHealth[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            const quotes = await fetchFlaggedQuotes();
            const healthData = await fetchSystemHealth();
            setOutliers(quotes);
            setHealth(healthData);
            setLoading(false);
        };
        loadData();
    }, []);

    if (loading) return <div className="p-8 text-center">Loading Cloud Monitoring...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Admin Operations Console</h2>
                    <p className="text-slate-500 text-sm">GCP Architecture Monitoring & Outlier Detection</p>
                </div>
                <div className="flex items-center gap-2 bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    SYSTEM OPERATIONAL
                </div>
            </div>

            {/* Service Health Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {health.map((svc, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-semibold text-slate-500 uppercase">{svc.service}</span>
                            {svc.service.includes('Cloud') ? <Cloud size={14} className="text-blue-400"/> : <Server size={14} className="text-slate-400"/>}
                        </div>
                        <div className="flex items-center gap-2">
                            {svc.status === 'HEALTHY' ? (
                                <CheckBadge />
                            ) : (
                                <AlertTriangle size={16} className="text-red-500" />
                            )}
                            <span className="font-bold text-slate-700">{svc.status}</span>
                        </div>
                        <div className="mt-2 text-xs text-slate-400">Latency: {svc.latency}</div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Outlier Detection Section */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-md border border-red-100 overflow-hidden">
                    <div className="bg-red-50/50 p-4 border-b border-red-100 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <ShieldAlert className="text-red-500" size={20} />
                            <h3 className="font-bold text-slate-800">Flagged Outlier Quotes</h3>
                        </div>
                        <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded">Action Required</span>
                    </div>
                    
                    <div className="p-0">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-3">Quote ID</th>
                                    <th className="px-6 py-3">Installer</th>
                                    <th className="px-6 py-3">Size (kW)</th>
                                    <th className="px-6 py-3">Price (BDT)</th>
                                    <th className="px-6 py-3">Reason</th>
                                    <th className="px-6 py-3">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {outliers.map((quote) => (
                                    <tr key={quote.id} className="bg-white border-b border-slate-50 hover:bg-slate-50">
                                        <td className="px-6 py-4 font-mono text-slate-600">{quote.id}</td>
                                        <td className="px-6 py-4">{quote.installerId}</td>
                                        <td className="px-6 py-4">{quote.systemSizeKw} kW</td>
                                        <td className="px-6 py-4 font-bold">৳{quote.priceTotal.toLocaleString()}</td>
                                        <td className="px-6 py-4 text-red-500">
                                            {quote.priceTotal / quote.systemSizeKw < 50000 ? "Too Low (Suspicious)" : "Too High (>50% Avg)"}
                                        </td>
                                        <td className="px-6 py-4">
                                            <button className="text-blue-600 hover:underline mr-3">Review</button>
                                            <button className="text-red-600 hover:underline">Reject</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-4 bg-slate-50 text-xs text-slate-500 border-t border-slate-100">
                        * Outliers detected by Cloud Function `detect_outliers` analyzing deviation from rolling median.
                    </div>
                </div>

                {/* Database Stats */}
                <div className="bg-white rounded-xl shadow-md border border-slate-100 p-6">
                    <div className="flex items-center gap-2 mb-6">
                        <Database className="text-emerald-600" size={20} />
                        <h3 className="font-bold text-slate-800">Firestore Analytics</h3>
                    </div>
                    
                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-slate-500">Total Quotes</span>
                                <span className="font-bold text-slate-800">12,402</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2">
                                <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-slate-500">Completed Projects</span>
                                <span className="font-bold text-slate-800">3,891</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2">
                                <div className="bg-blue-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-slate-500">Active Installers</span>
                                <span className="font-bold text-slate-800">145</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2">
                                <div className="bg-purple-500 h-2 rounded-full" style={{ width: '25%' }}></div>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-slate-100">
                            <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">Last Scheduled Aggregation</h4>
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                <Activity size={16} />
                                <span>2 mins ago via <span className="font-mono bg-slate-100 px-1 rounded">Cloud Scheduler</span></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CheckBadge = () => (
    <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
);

export default AdminDashboard;
