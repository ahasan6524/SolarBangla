
import React, { useState } from 'react';
import { Mail, Lock, User, ArrowRight, Sun, MapPin, Phone, Home, CheckCircle, AlertCircle } from 'lucide-react';
import { login, register, loginWithGoogle } from '../services/firebase';
import { updateUserProfile, getUserProfile } from '../services/firebase/user.service';
import { UserProfile } from '../types';

interface AuthProps {
    onLogin: (user: UserProfile) => void;
}

type AuthView = 'LOGIN' | 'REGISTER' | 'COMPLETE_PROFILE';

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
    const [view, setView] = useState<AuthView>('LOGIN');
    const [loading, setLoading] = useState(false);

    // Consolidated Form State
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        name: '',
        phone: '',
        address: '',
        district: 'Dhaka'
    });

    const [error, setError] = useState('');

    // --- Validation Helpers ---
    const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const validatePhone = (phone: string) => /^01[3-9]\d{8}$/.test(phone);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (view === 'LOGIN') {
                if (!validateEmail(formData.email)) throw new Error('Invalid email format');
                const user = await login(formData.email, formData.password);
                onLogin(user);
            } else if (view === 'REGISTER') {
                // Registration Validation
                if (!validateEmail(formData.email)) throw new Error('Invalid email format');
                if (formData.password.length < 6) throw new Error('Password must be at least 6 characters');
                if (formData.password !== formData.confirmPassword) throw new Error('Passwords do not match');
                if (!validatePhone(formData.phone)) throw new Error('Invalid Bangladeshi phone number (e.g., 017XXXXXXXX)');
                if (!formData.address) throw new Error('Address is required');

                const user = await register(
                    formData.email,
                    formData.password,
                    formData.name,
                    formData.phone,
                    formData.address,
                    formData.district
                );
                onLogin(user);
            } else if (view === 'COMPLETE_PROFILE') {
                // Profile Completion Validation
                if (!validatePhone(formData.phone)) throw new Error('Invalid Bangladeshi phone number (e.g., 017XXXXXXXX)');
                if (!formData.address) throw new Error('Address is required');

                // We need the current user to update. 
                // In a real app, we might store the temp user in state/context. 
                // For this flow, we assume the user IS authenticated in Firebase, just profile incomplete.
                // We'll re-fetch the current user from the service or passing it via state would be better, 
                // but let's assume we can get the uid from the previous step or re-auth.
                // *Self-Correction*: 'loginWithGoogle' returns the user. We should store that temp user.
                if (!tempUser) throw new Error('Session expired. Please try again.');

                await updateUserProfile(tempUser.uid, {
                    phone: formData.phone,
                    address: formData.address,
                    district: formData.district,
                    updatedAt: new Date() // Firestore Timestamp handled by service
                });

                // Fetch fresh profile
                const updatedUser = await getUserProfile(tempUser.uid);
                if (updatedUser) onLogin(updatedUser);
            }
        } catch (err: any) {
            console.error("Auth Error:", err);
            if (err.code === 'auth/email-already-in-use') {
                setError("Account already exists. Please switch to Log In.");
                // Optional: setView('LOGIN'); // Could auto-switch but message is safer
            } else {
                setError(err.message || 'Authentication failed.');
            }
        } finally {
            setLoading(false);
        }
    };

    // Store temporarily authenticated user who needs profile completion
    const [tempUser, setTempUser] = useState<UserProfile | null>(null);

    const handleGoogleLogin = async () => {
        setLoading(true);
        setError('');
        try {
            const user = await loginWithGoogle();

            // Check for profile completeness
            if (!user.phone || !user.address) {
                setTempUser(user);
                setFormData(prev => ({
                    ...prev,
                    name: user.displayName,
                    email: user.email,
                    // Pre-fill missing fields if any partial data exists (unlikely for new users)
                }));
                setView('COMPLETE_PROFILE');
            } else {
                onLogin(user);
            }
        } catch (err: any) {
            console.error("Auth Error:", err);
            if (err.code === 'auth/email-already-in-use') {
                setError("This email is already registered. Please Log In instead.");
            } else {
                setError(err.message || 'Authentication failed.');
            }
        } finally {
            setLoading(false);
        }
    };

    const toggleView = () => {
        setError('');
        setView(view === 'LOGIN' ? 'REGISTER' : 'LOGIN');
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
            <div className={`bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col transition-all duration-300`}>
                <div className="p-8 w-full">
                    <div className="text-center mb-8">
                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white mx-auto mb-4 shadow-lg">
                            <Sun size={24} fill="currentColor" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800">
                            {view === 'LOGIN' && 'Welcome Back'}
                            {view === 'REGISTER' && 'Create Account'}
                            {view === 'COMPLETE_PROFILE' && 'Complete Profile'}
                        </h2>
                        <p className="text-slate-500 text-sm mt-1">
                            {view === 'LOGIN' && 'Access your solar dashboard'}
                            {view === 'REGISTER' && 'Join SolarBangla to get instant quotes'}
                            {view === 'COMPLETE_PROFILE' && 'We need a few more details to continue'}
                        </p>
                    </div>

                    {/* Google Auth (Only show on Login/Register) */}
                    {view !== 'COMPLETE_PROFILE' && (
                        <div className="mb-6">
                            <button
                                onClick={handleGoogleLogin}
                                type="button"
                                className="w-full bg-white border border-slate-300 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-50 transition-colors flex items-center justify-center gap-3 shadow-sm"
                            >
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                </svg>
                                {view === 'LOGIN' ? 'Sign in with Google' : 'Sign up with Google'}
                            </button>

                            <div className="relative my-6">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-slate-200"></div>
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-2 bg-white text-slate-500">Or continue with email</span>
                                </div>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Name Field - Register Only */}
                        {view === 'REGISTER' && (
                            <div>
                                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-3 text-slate-400" size={18} />
                                    <input
                                        type="text"
                                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                        placeholder="Rahim Ahmed"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        {/* Email & Password - Not for Complete Profile */}
                        {view !== 'COMPLETE_PROFILE' && (
                            <>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Email Address</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                                        <input
                                            type="email"
                                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                            placeholder="user@example.com"
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                                        <input
                                            type="password"
                                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                            placeholder="••••••••"
                                            value={formData.password}
                                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                                            required
                                            minLength={6}
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        {/* Confirm Password - Register Only */}
                        {view === 'REGISTER' && (
                            <div>
                                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Confirm Password</label>
                                <div className="relative">
                                    <CheckCircle className="absolute left-3 top-3 text-slate-400" size={18} />
                                    <input
                                        type="password"
                                        className={`w-full pl-10 pr-4 py-2.5 rounded-lg border focus:ring-2 outline-none transition-all ${formData.confirmPassword && formData.password !== formData.confirmPassword
                                            ? 'border-red-300 focus:ring-red-200 focus:border-red-400'
                                            : 'border-slate-200 focus:ring-emerald-500 focus:border-emerald-500'
                                            }`}
                                        placeholder="••••••••"
                                        value={formData.confirmPassword}
                                        onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        {/* Contact Details - Register OR Complete Profile */}
                        {(view === 'REGISTER' || view === 'COMPLETE_PROFILE') && (
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-4 animate-in fade-in slide-in-from-top-2">
                                <h3 className="text-sm font-bold text-slate-700 border-b border-slate-200 pb-2">Customer Details</h3>

                                <div>
                                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Mobile Number</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-3 text-slate-400" size={18} />
                                        <input
                                            type="tel"
                                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                                            placeholder="01711XXXXXX"
                                            value={formData.phone}
                                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-1">Format: 11 digits (e.g. 017...)</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Street Address</label>
                                        <div className="relative">
                                            <Home className="absolute left-3 top-3 text-slate-400" size={18} />
                                            <input
                                                type="text"
                                                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                                                placeholder="House #, Road #, Area"
                                                value={formData.address}
                                                onChange={e => setFormData({ ...formData, address: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="col-span-2">
                                        <label className="block text-xs font-bold text-slate-600 uppercase mb-1">District</label>
                                        <div className="relative">
                                            <MapPin className="absolute left-3 top-3 text-slate-400" size={18} />
                                            <select
                                                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none"
                                                value={formData.district}
                                                onChange={e => setFormData({ ...formData, district: e.target.value })}
                                            >
                                                {['Dhaka', 'Chittagong', 'Sylhet', 'Rajshahi', 'Khulna', 'Barisal', 'Rangpur', 'Mymensingh'].map(d => (
                                                    <option key={d} value={d}>{d}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="flex items-start gap-2 text-red-600 text-xs font-semibold bg-red-50 p-3 rounded-lg border border-red-100">
                                <AlertCircle size={16} className="shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors shadow-lg flex items-center justify-center gap-2 mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Processing...' : (
                                <>
                                    {view === 'LOGIN' && 'Sign In'}
                                    {view === 'REGISTER' && 'Create Account'}
                                    {view === 'COMPLETE_PROFILE' && 'Complete Profile'}
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    {/* View Toggles */}
                    {view !== 'COMPLETE_PROFILE' && (
                        <div className="mt-6 text-center">
                            <p className="text-sm text-slate-500">
                                {view === 'LOGIN' ? "Don't have an account? " : "Already have an account? "}
                                <button
                                    onClick={toggleView}
                                    className="text-emerald-600 font-bold hover:underline"
                                >
                                    {view === 'LOGIN' ? 'Sign Up' : 'Log In'}
                                </button>
                            </p>
                        </div>
                    )}

                    {view === 'COMPLETE_PROFILE' && (
                        <div className="mt-4 text-center">
                            <button
                                onClick={() => { setView('LOGIN'); setTempUser(null); }}
                                className="text-sm text-slate-400 hover:text-slate-600 underline"
                            >
                                Cancel and Sign Out
                            </button>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default Auth;
