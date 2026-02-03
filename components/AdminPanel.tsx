
import React, { useState, useEffect } from 'react';
import { Users, ShoppingBag, Plus, Save, Database, LogOut, Sun, X, Mail, Phone, MapPin, Calendar, Zap, FileText } from 'lucide-react';
import { UserProfile, SolarEstimate } from '../types';
import { createVendor, getAllUsers, getUserSolarEstimates } from '../services/firebase';

interface ExtendedUserProfile extends UserProfile {
    latestEstimate?: SolarEstimate;
}

interface AdminPanelProps {
    user: UserProfile;
    onLogout: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState<'VENDORS' | 'USERS'>('VENDORS');
    const [customers, setCustomers] = useState<ExtendedUserProfile[]>([]);

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState<ExtendedUserProfile | null>(null);

    const generateEmailLink = (customer: ExtendedUserProfile) => {
        const subject = `Solar Proposal for ${customer.displayName} - SolarBangla`;
        let body = `Dear ${customer.displayName},\n\nI hope this email finds you well.\n\n`;

        if (customer.latestEstimate) {
            const est = customer.latestEstimate.result;
            body += `We reviewed your recent interest in a ${est.recommendedKw}kW solar system at ${customer.address || 'your location'}.\n`;
            body += `Based on your monthly bill, this system is perfectly sized to maximize your savings.\n\n`;
            body += `Project Estimate: ৳${(est.estimatedPriceMin / 100000).toFixed(1)} Lakh - ৳${(est.estimatedPriceMax / 100000).toFixed(1)} Lakh\n`;
            body += `Roof Area Required: Approx ${est.roofNeededSqFt} sq ft\n\n`;
        } else {
            body += `We noticed you created an account with SolarBangla but haven't run a calculation yet.\n`;
        }

        body += `Would you be available for a brief call to discuss a custom quote?\n\nBest regards,\nSolarBangla Team\n+880 1700-000000`;

        return `https://mail.google.com/mail/?view=cm&fs=1&to=${customer.email}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    // Vendor Form State
    const [vendorForm, setVendorForm] = useState({
        name: '',
        location: 'Dhaka',
        pricePerWatt: 60000,
        panelBrand: '',
        inverterBrand: '',
        licenseNumber: ''
    });

    useEffect(() => {
        if (activeTab === 'USERS') {
            const fetchData = async () => {
                try {
                    const users = await getAllUsers();
                    // Fetch latest solar estimate for each user
                    const usersWithEstimates = await Promise.all(
                        users.map(async (user) => {
                            try {
                                const estimates = await getUserSolarEstimates(user.uid);
                                // Assuming estimates are ordered by desc date, take the first one
                                const latest = estimates.length > 0 ? estimates[0] : undefined;
                                return { ...user, latestEstimate: latest };
                            } catch (e) {
                                console.error(`Failed to fetch estimates for ${user.uid}`, e);
                                return user;
                            }
                        })
                    );
                    setCustomers(usersWithEstimates);
                } catch (err) {
                    console.error('Failed to load customers:', err);
                }
            };
            fetchData();
        }
    }, [activeTab]);

    const handleAddVendor = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createVendor({
                companyInfo: {
                    name: vendorForm.name,
                    email: '',
                    phone: '',
                    address: '',
                    district: vendorForm.location,
                    licenseNumber: vendorForm.licenseNumber
                },
                services: ['installation'],
                pricing: {
                    pricePerWatt: vendorForm.pricePerWatt
                },
                rating: {
                    average: 5.0,
                    totalReviews: 0
                },
                status: 'ACTIVE',
                verified: true,
                badges: ['New Seller', 'Verified']
            });
            alert('Vendor Added Successfully to Firebase!');
            setVendorForm({ name: '', location: 'Dhaka', pricePerWatt: 60000, panelBrand: '', inverterBrand: '', licenseNumber: '' });
        } catch (error) {
            alert('Failed to add vendor: ' + (error as Error).message);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Sidebar */}
            <div className="w-64 bg-slate-900 text-white flex flex-col">
                <div className="p-6 border-b border-slate-800 flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center text-white">
                        <Sun size={18} fill="currentColor" />
                    </div>
                    <span className="font-bold text-xl">SolarAdmin</span>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <button
                        onClick={() => setActiveTab('VENDORS')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'VENDORS' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}
                    >
                        <ShoppingBag size={20} /> Manage Vendors
                    </button>
                    <button
                        onClick={() => setActiveTab('USERS')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'USERS' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}
                    >
                        <Users size={20} /> Customer Data
                    </button>
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <div className="mb-4 px-4">
                        <div className="text-sm font-bold text-white">{user.displayName}</div>
                        <div className="text-xs text-slate-500">{user.email}</div>
                    </div>
                    <button onClick={onLogout} className="w-full flex items-center gap-2 px-4 py-2 text-red-400 hover:bg-slate-800 rounded-lg text-sm transition-colors">
                        <LogOut size={16} /> Sign Out
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-8 overflow-y-auto">
                {activeTab === 'VENDORS' ? (
                    <div className="max-w-2xl mx-auto">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <Plus className="text-emerald-600" /> Add New Vendor / Service
                        </h2>

                        <form onSubmit={handleAddVendor} className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Company Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                                        value={vendorForm.name}
                                        onChange={e => setVendorForm({ ...vendorForm, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">License Number</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                                        value={vendorForm.licenseNumber}
                                        onChange={e => setVendorForm({ ...vendorForm, licenseNumber: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Price per Watt (BDT)</label>
                                    <input
                                        type="number"
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                                        value={vendorForm.pricePerWatt}
                                        onChange={e => setVendorForm({ ...vendorForm, pricePerWatt: Number(e.target.value) })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Location</label>
                                    <select
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                                        value={vendorForm.location}
                                        onChange={e => setVendorForm({ ...vendorForm, location: e.target.value })}
                                    >
                                        <option>Dhaka</option>
                                        <option>Chittagong</option>
                                        <option>Sylhet</option>
                                        <option>Rajshahi</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Panel Brand</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                                        placeholder="e.g. Longi"
                                        value={vendorForm.panelBrand}
                                        onChange={e => setVendorForm({ ...vendorForm, panelBrand: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Inverter Brand</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                                        placeholder="e.g. Huawei"
                                        value={vendorForm.inverterBrand}
                                        onChange={e => setVendorForm({ ...vendorForm, inverterBrand: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <button type="submit" className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors flex items-center justify-center gap-2">
                                <Save size={18} /> Save Vendor to Database
                            </button>
                        </form>
                    </div>
                ) : (
                    <div className="max-w-7xl mx-auto">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                                    <Database className="text-emerald-600" /> Customer Registry
                                </h2>
                                <p className="text-slate-500 text-sm mt-1">Manage and view all registered users and their solar data</p>
                            </div>

                            {/* Search Bar */}
                            <div className="relative w-full md:w-96">
                                <input
                                    type="text"
                                    placeholder="Search by name, email, or phone..."
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none shadow-sm transition-all"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                                <svg className="w-5 h-5 text-slate-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50/50 border-b border-slate-100">
                                            <th className="p-5 text-xs font-bold text-slate-500 uppercase tracking-wider">User Profile</th>
                                            <th className="p-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Contact Info</th>
                                            <th className="p-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Location</th>
                                            <th className="p-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Solar Assessment</th>
                                            <th className="p-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {customers.filter(c =>
                                            c.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            (c.phone && c.phone.includes(searchTerm))
                                        ).map(c => (
                                            <tr
                                                key={c.uid}
                                                onClick={() => setSelectedCustomer(c)}
                                                className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                                            >
                                                <td className="p-5">
                                                    <div className="flex items-center gap-3">
                                                        {c.photoURL ? (
                                                            <img src={c.photoURL} alt={c.displayName} className="w-10 h-10 rounded-full object-cover border border-slate-200 shadow-sm" />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-lg border border-emerald-200">
                                                                {c.displayName.charAt(0).toUpperCase()}
                                                            </div>
                                                        )}
                                                        <div>
                                                            <div className="font-bold text-slate-800 text-sm">{c.displayName}</div>
                                                            <div className="text-xs text-slate-400 font-mono mt-0.5">UID: {c.uid.slice(0, 8)}...</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-5">
                                                    <div className="flex flex-col gap-1">
                                                        <div className="text-sm text-slate-600 font-medium flex items-center gap-2">
                                                            <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><path d="M22 6l-10 7L2 6"></path></svg>
                                                            {c.email}
                                                        </div>
                                                        <div className="text-xs text-slate-500 font-mono flex items-center gap-2">
                                                            <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                                                            {c.phone || 'N/A'}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-5">
                                                    <div className="text-sm text-slate-700 max-w-[200px] truncate" title={c.address}>
                                                        {c.address ? c.address : <span className="text-slate-300 italic">No Address</span>}
                                                    </div>
                                                    {c.district && (
                                                        <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wide border border-slate-200">
                                                            {c.district}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="p-5">
                                                    {c.latestEstimate ? (
                                                        <div className="bg-emerald-50/50 rounded-lg p-2 border border-emerald-100/50">
                                                            <div className="flex items-center justify-between gap-4 mb-1">
                                                                <span className="text-[10px] uppercase font-bold text-emerald-600 tracking-wider">Need</span>
                                                                <span className="text-sm font-bold text-slate-800">{c.latestEstimate.result.recommendedKw} kW</span>
                                                            </div>
                                                            <div className="flex items-center justify-between gap-4">
                                                                <span className="text-[10px] uppercase font-bold text-emerald-600 tracking-wider">Est.</span>
                                                                <span className="text-xs font-medium text-emerald-700">৳{(c.latestEstimate.result.estimatedPriceMin / 100000).toFixed(1)}L - {(c.latestEstimate.result.estimatedPriceMax / 100000).toFixed(1)}L</span>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-300 text-xs italic">No calculation yet</span>
                                                    )}
                                                </td>
                                                <td className="p-5">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${c.role === 'ADMIN'
                                                            ? 'bg-purple-50 text-purple-700 border-purple-100'
                                                            : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                            }`}>
                                                            {c.role}
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {customers.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="p-12 text-center text-slate-400 flex flex-col items-center gap-2">
                                                    <Users size={32} className="opacity-20" />
                                                    <span>No customers found in database.</span>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div >

            {/* Customer Details Modal */}
            {selectedCustomer && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
                            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                <Users className="text-emerald-600" size={20} /> Customer Profile
                            </h3>
                            <button
                                onClick={() => setSelectedCustomer(null)}
                                className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-8">
                            {/* Profile Header */}
                            <div className="flex items-start gap-6 mb-8">
                                {selectedCustomer.photoURL ? (
                                    <img src={selectedCustomer.photoURL} alt={selectedCustomer.displayName} className="w-20 h-20 rounded-2xl object-cover shadow-md border-2 border-white ring-1 ring-slate-100" />
                                ) : (
                                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-3xl font-bold shadow-md">
                                        {selectedCustomer.displayName.charAt(0).toUpperCase()}
                                    </div>
                                )}
                                <div className="flex-1">
                                    <h2 className="text-2xl font-bold text-slate-800 mb-1">{selectedCustomer.displayName}</h2>
                                    <div className="flex items-center gap-2 text-slate-500 mb-3">
                                        <Mail size={14} /> {selectedCustomer.email}
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100">
                                            Role: {selectedCustomer.role}
                                        </span>
                                        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
                                            UID: {selectedCustomer.uid.slice(0, 8)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Contact Info */}
                                <div className="space-y-4">
                                    <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Contact Information</h4>

                                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                        <Phone className="text-slate-400" size={18} />
                                        <div>
                                            <div className="text-xs text-slate-400">Mobile Number</div>
                                            <div className="font-semibold text-slate-700">{selectedCustomer.phone || 'Not Provided'}</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                        <MapPin className="text-slate-400" size={18} />
                                        <div>
                                            <div className="text-xs text-slate-400">Address</div>
                                            <div className="font-semibold text-slate-700">
                                                {selectedCustomer.address ? `${selectedCustomer.address}, ${selectedCustomer.district}` : 'Not Provided'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                        <Calendar className="text-slate-400" size={18} />
                                        <div>
                                            <div className="text-xs text-slate-400">Joined Date</div>
                                            <div className="font-semibold text-slate-700">
                                                {selectedCustomer.createdAt?.seconds
                                                    ? new Date(selectedCustomer.createdAt.seconds * 1000).toLocaleDateString()
                                                    : 'Unknown'}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Solar Data */}
                                <div className="space-y-4">
                                    <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Solar Assessment</h4>

                                    {selectedCustomer.latestEstimate ? (
                                        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-100 space-y-3">
                                            <div className="flex items-center justify-between border-b border-emerald-100/50 pb-2">
                                                <span className="text-sm text-emerald-800 font-medium flex items-center gap-2">
                                                    <Zap size={16} /> Rec. System
                                                </span>
                                                <span className="text-lg font-bold text-emerald-700">{selectedCustomer.latestEstimate.result.recommendedKw} kW</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-emerald-800">Est. Price</span>
                                                <span className="font-bold text-emerald-700">
                                                    ৳{(selectedCustomer.latestEstimate.result.estimatedPriceMin / 100000).toFixed(1)}L
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-emerald-800">Monthly units</span>
                                                <span className="font-bold text-emerald-700">
                                                    {selectedCustomer.latestEstimate.result.dailyUnits * 30} kWh
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-emerald-800">Roof Area</span>
                                                <span className="font-bold text-emerald-700">
                                                    ~{selectedCustomer.latestEstimate.result.roofNeededSqFt} sq ft
                                                </span>
                                            </div>

                                            <div className="pt-2 text-xs text-emerald-600/70 text-right">
                                                Calculated: {new Date(selectedCustomer.latestEstimate.createdAt.seconds * 1000).toLocaleDateString()}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center border-dashed">
                                            <FileText className="text-slate-300 mb-2" size={32} />
                                            <p className="text-slate-500 font-medium">No Calculation Data</p>
                                            <p className="text-xs text-slate-400">User hasn't used the calculator yet.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 rounded-b-2xl">
                            <button
                                onClick={() => setSelectedCustomer(null)}
                                className="px-5 py-2.5 rounded-xl text-slate-600 font-bold hover:bg-slate-200 transition-colors"
                            >
                                Close
                            </button>
                            <a
                                href={generateEmailLink(selectedCustomer)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200 flex items-center gap-2"
                            >
                                <Mail size={18} /> Send Personalized Email
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div >
    );
};

export default AdminPanel;
