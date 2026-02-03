
import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Sun, ShoppingBag, Wallet, Menu, X, ShieldCheck, Database, CloudLightning, Activity, Zap, Server, Globe, ArrowRight, Users, CheckCircle, LogOut } from 'lucide-react';
import { AppView, SolarCalculationResult, UserProfile } from '../types';
import SolarCalculator from './SolarCalculator';
import PriceTrends from './PriceTrends';
import InstallerMarketplace from './InstallerMarketplace';
import EMICalculator from './EMICalculator';
import ChatAssistant from './ChatAssistant';
import WeatherWidget from './WeatherWidget';
import SavingsChart from './SavingsChart';
import ProjectStatus from './ProjectStatus';
import { saveSolarEstimate } from '../services/firebase';

interface UserPanelProps {
  user: UserProfile;
  onLogout: () => void;
}

const UserPanel: React.FC<UserPanelProps> = ({ user, onLogout }) => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lastCalculation, setLastCalculation] = useState<SolarCalculationResult | null>(null);

  // Simulated IoT Data state
  const [totalGen, setTotalGen] = useState(14520);
  const [activeInverters, setActiveInverters] = useState(842);

  // Simulate live IoT data stream
  useEffect(() => {
    const interval = setInterval(() => {
      setTotalGen(prev => prev + Math.floor(Math.random() * 5));
      if (Math.random() > 0.8) setActiveInverters(prev => prev + (Math.random() > 0.5 ? 1 : -1));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleNav = (view: AppView) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  const handleCalculationComplete = (input: SolarCalculationInput, res: SolarCalculationResult) => {
    setLastCalculation(res);
    // Save data to Firebase
    saveSolarEstimate(user.uid, input, res)
      .catch(err => console.error('Failed to save calculation:', err));
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.CALCULATOR:
        return (
          <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
            <div className="mb-8 text-center">
              <h1 className="text-3xl font-bold text-slate-900">Solar Feasibility Calculator</h1>
              <p className="text-slate-500 mt-2">Serverless estimation powered by Cloud Functions & regional irradiance data</p>
            </div>
            <SolarCalculator onCalculate={handleCalculationComplete} />

            {lastCalculation && (
              <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-10 fade-in duration-700">
                <div className="lg:col-span-2">
                  <SavingsChart systemSizeKw={lastCalculation.recommendedKw} initialInvestment={lastCalculation.estimatedPriceMin} />
                </div>
                <div className="space-y-6">
                  <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-xl">
                    <span className="text-emerald-600 text-sm font-semibold uppercase">System Size</span>
                    <div className="text-3xl font-bold text-slate-800 mt-1">{lastCalculation.recommendedKw} kW</div>
                    <p className="text-slate-500 text-xs mt-2">Daily Demand: {lastCalculation.dailyUnits} kWh</p>
                  </div>
                  <div className="bg-purple-50 border border-purple-100 p-6 rounded-xl">
                    <span className="text-purple-600 text-sm font-semibold uppercase">Roof Needed</span>
                    <div className="text-3xl font-bold text-slate-800 mt-1">{lastCalculation.roofNeededSqFt}</div>
                    <p className="text-slate-500 text-xs mt-2">Square Feet (Approx)</p>
                  </div>
                  <div className="bg-amber-50 border border-amber-100 p-6 rounded-xl">
                    <span className="text-amber-600 text-sm font-semibold uppercase">Monthly EMI</span>
                    <div className="text-2xl font-bold text-slate-800 mt-1">৳{lastCalculation.monthlyEMI.toLocaleString()}</div>
                    <p className="text-slate-500 text-xs mt-2">5 Year Tenure</p>
                  </div>
                </div>

                <div className="lg:col-span-3 text-center mt-4">
                  <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full text-sm font-bold">
                    <CheckCircle size={16} /> Result Saved to Your Account
                  </div>
                </div>
              </div>
            )}

            {lastCalculation && (
              <div className="mt-12 flex justify-center">
                <button
                  onClick={() => handleNav(AppView.MARKETPLACE)}
                  className="bg-slate-900 text-white px-8 py-3 rounded-full hover:bg-slate-800 transition-colors shadow-lg"
                >
                  View Verified Installers
                </button>
              </div>
            )}
          </div>
        );
      case AppView.MARKETPLACE:
        return (
          <div className="max-w-7xl mx-auto animate-in fade-in duration-500">
            <InstallerMarketplace initialSystemSize={lastCalculation?.recommendedKw} />
          </div>
        );
      case AppView.FINANCING:
        return (
          <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
            <div className="mb-8 text-center">
              <h1 className="text-3xl font-bold text-slate-900">Solar Financing</h1>
              <p className="text-slate-500 mt-2">Plan your investment with our partners</p>
            </div>
            <EMICalculator />
          </div>
        );
      case AppView.DASHBOARD:
        return (
          <div className="max-w-6xl mx-auto animate-in fade-in duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <PriceTrends />
              <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 flex flex-col justify-center items-center text-center">
                <Database size={48} className="text-slate-300 mb-4" />
                <h3 className="text-xl font-bold text-slate-800">Public Data Registry</h3>
                <p className="text-slate-500 mt-2 px-8">We use <span className="font-mono text-emerald-600 bg-emerald-50 px-1 rounded">Cloud Firestore</span> to store anonymized project data. This ensures the pricing trends you see are statistically significant.</p>
              </div>
            </div>
          </div>
        );
      case AppView.HOME:
      default:
        return (
          <div className="animate-in fade-in duration-700 space-y-20">
            {/* Hero Section */}
            <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white py-24 px-8 shadow-2xl">
              {/* Background Cloud Grid */}
              <div className="absolute inset-0 bg-grid-pattern opacity-20"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/90 to-transparent z-10"></div>

              <div className="relative z-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-400 rounded-full text-sm font-bold mb-6 border border-emerald-500/20 backdrop-blur-sm">
                    <CloudLightning size={16} />
                    <span>BANGLADESH'S FIRST CLOUD SOLAR NETWORK</span>
                  </div>
                  <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight tracking-tight">
                    Powering Homes with <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">Intelligent Energy</span>
                  </h1>
                  <p className="text-slate-300 text-lg mb-8 leading-relaxed">
                    SolarBangla uses <strong>Cloud Serverless Architecture</strong> to connect you with verified installers, aggregated market rates, and smart financing.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 mb-8">
                    <button
                      onClick={() => handleNav(AppView.CALCULATOR)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg shadow-emerald-900/40 flex items-center justify-center gap-2"
                    >
                      <Sun size={20} /> Calculate Savings
                    </button>
                    <button
                      onClick={() => handleNav(AppView.MARKETPLACE)}
                      className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 px-8 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                    >
                      <ShoppingBag size={20} /> View Marketplace
                    </button>
                  </div>

                  {/* Weather Widget Integrated in Hero */}
                  <div className="max-w-md animate-in slide-in-from-left-4 fade-in duration-1000">
                    <WeatherWidget />
                  </div>
                </div>

                {/* IoT Simulation Card in Hero */}
                <div className="hidden lg:block bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 transform rotate-2 hover:rotate-0 transition-transform duration-500">
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-500/20 rounded-lg">
                        <Activity className="text-emerald-400 animate-pulse" size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-white">Live Cloud IoT Stream</h3>
                        <p className="text-xs text-slate-400">Ingested via Google Cloud Pub/Sub</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-mono font-bold text-emerald-400">{totalGen.toLocaleString()} kW</div>
                      <div className="text-xs text-slate-400">Real-time Generation</div>
                    </div>
                  </div>

                  {/* Simulated Graph Lines */}
                  <div className="h-32 flex items-end justify-between gap-1 mb-4">
                    {[40, 65, 45, 80, 55, 90, 70, 85, 60, 75, 50, 95].map((h, i) => (
                      <div key={i} className="w-full bg-emerald-500/20 rounded-t-sm relative group">
                        <div className="absolute bottom-0 w-full bg-emerald-500 rounded-t-sm transition-all duration-1000" style={{ height: `${h}%` }}></div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-800/50 p-3 rounded-xl border border-white/5">
                      <div className="text-slate-400 text-xs mb-1">Active Inverters</div>
                      <div className="flex items-center gap-2">
                        <Server size={16} className="text-blue-400" />
                        <span className="font-mono font-bold text-white">{activeInverters}</span>
                      </div>
                    </div>
                    <div className="bg-slate-800/50 p-3 rounded-xl border border-white/5">
                      <div className="text-slate-400 text-xs mb-1">CO2 Offset (Today)</div>
                      <div className="flex items-center gap-2">
                        <Globe size={16} className="text-green-400" />
                        <span className="font-mono font-bold text-white">{(totalGen * 0.4).toFixed(1)} tons</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* How It Works Section */}
            <div className="max-w-6xl mx-auto px-4">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Your Journey to Solar Energy</h2>
                <p className="text-slate-500 max-w-2xl mx-auto">We've simplified the complex process of solar adoption into four easy steps, supported by robust cloud technology.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {[
                  { icon: Sun, title: "1. Calculate", desc: "Input your bill and location. Our Cloud Functions estimate your system size instantly." },
                  { icon: ShoppingBag, title: "2. Compare", desc: "Browse proposals from verified EPCs. AI filters out price outliers automatically." },
                  { icon: Wallet, title: "3. Finance", desc: "Apply for green loans directly through our partner banks with EMI simulation." },
                  { icon: CheckCircle, title: "4. Install", desc: "Select your installer and track progress. Get guaranteed generation." }
                ].map((step, idx) => (
                  <div key={idx} className="relative group">
                    <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-slate-700 shadow-sm mb-6 group-hover:bg-emerald-50 group-hover:border-emerald-200 group-hover:text-emerald-600 transition-colors z-10 relative">
                      <step.icon size={32} />
                    </div>
                    {idx !== 3 && <div className="hidden md:block absolute top-8 left-16 w-full h-0.5 bg-slate-100 -z-0"></div>}
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{step.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Features Grid Bottom */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div
                onClick={() => handleNav(AppView.DASHBOARD)}
                className="group bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl transition-all cursor-pointer"
              >
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 transition-transform">
                  <LayoutDashboard />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Price Intelligence</h3>
                <p className="text-slate-500">Automated price aggregation runs via Cloud Scheduler to ensure you never overpay.</p>
              </div>

              <div
                className="group bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl transition-all cursor-pointer opacity-50"
              >
                <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center text-red-600 mb-6">
                  <ShieldCheck />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Outlier Detection</h3>
                <p className="text-slate-500">Admin Only Feature. Contact support for access.</p>
              </div>

              <div
                onClick={() => handleNav(AppView.FINANCING)}
                className="group bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl transition-all cursor-pointer"
              >
                <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600 mb-6 group-hover:scale-110 transition-transform">
                  <Wallet />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Green Financing</h3>
                <p className="text-slate-500">Calculate EMI and apply for solar loans directly through our banking partners.</p>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="py-12 border-t border-slate-200 text-center">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-8">Trusted by Industry Leaders</p>
              <div className="flex flex-wrap justify-center gap-12 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                <div className="flex items-center gap-2 text-xl font-bold text-slate-700"><CloudLightning /> Google Cloud</div>
                <div className="flex items-center gap-2 text-xl font-bold text-slate-700"><Server /> IDCOL</div>
                <div className="flex items-center gap-2 text-xl font-bold text-slate-700"><Sun /> SREDA</div>
                <div className="flex items-center gap-2 text-xl font-bold text-slate-700"><Wallet /> BRAC Bank</div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => handleNav(AppView.HOME)}
            >
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center text-white shadow-md">
                <Sun size={20} fill="currentColor" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-900">SolarBangla</span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              <button onClick={() => handleNav(AppView.HOME)} className={`text-sm font-medium transition-colors ${currentView === AppView.HOME ? 'text-emerald-600' : 'text-slate-600 hover:text-slate-900'}`}>Home</button>
              <button onClick={() => handleNav(AppView.CALCULATOR)} className={`text-sm font-medium transition-colors ${currentView === AppView.CALCULATOR ? 'text-emerald-600' : 'text-slate-600 hover:text-slate-900'}`}>Calculator</button>
              <button onClick={() => handleNav(AppView.MARKETPLACE)} className={`text-sm font-medium transition-colors ${currentView === AppView.MARKETPLACE ? 'text-emerald-600' : 'text-slate-600 hover:text-slate-900'}`}>Marketplace</button>
              <button onClick={() => handleNav(AppView.FINANCING)} className={`text-sm font-medium transition-colors ${currentView === AppView.FINANCING ? 'text-emerald-600' : 'text-slate-600 hover:text-slate-900'}`}>Financing</button>
              <button onClick={() => handleNav(AppView.DASHBOARD)} className={`text-sm font-medium transition-colors ${currentView === AppView.DASHBOARD ? 'text-emerald-600' : 'text-slate-600 hover:text-slate-900'}`}>Public Data</button>

              <div className="h-6 w-px bg-slate-200 mx-2"></div>

              <div className="flex items-center gap-3">
                <div className="text-right hidden lg:block">
                  <div className="text-sm font-bold text-slate-800">{user.displayName}</div>
                  <div className="text-xs text-slate-500">User Account</div>
                </div>
                <button onClick={onLogout} className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-2 rounded-lg transition-colors" title="Logout">
                  <LogOut size={18} />
                </button>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-600">
                {mobileMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 animate-in slide-in-from-top-2 shadow-xl">
            <div className="px-4 pt-2 pb-4 space-y-1">
              <button onClick={() => handleNav(AppView.HOME)} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50">Home</button>
              <button onClick={() => handleNav(AppView.CALCULATOR)} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50">Calculator</button>
              <button onClick={() => handleNav(AppView.MARKETPLACE)} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50">Marketplace</button>
              <button onClick={() => handleNav(AppView.FINANCING)} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50">Financing</button>
              <button onClick={() => handleNav(AppView.DASHBOARD)} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50">Public Data</button>
              <button onClick={onLogout} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50">Sign Out</button>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>

      {/* AI Chat Assistant */}
      <ChatAssistant context={lastCalculation ? `System Size: ${lastCalculation.recommendedKw}kW, Est. Cost: ${lastCalculation.estimatedPriceMin} BDT, Roof: ${lastCalculation.roofNeededSqFt} sqft` : undefined} />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-20">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-md flex items-center justify-center text-white">
                  <Sun size={14} fill="currentColor" />
                </div>
                <span className="font-bold text-xl tracking-tight text-slate-900">SolarBangla</span>
              </div>
              <p className="text-sm text-slate-500 max-w-sm leading-relaxed mb-6">
                Bangladesh's first cloud-native solar infrastructure platform.
              </p>
            </div>
          </div>
          <div className="border-t border-slate-100 mt-12 pt-8 text-center text-xs text-slate-400">
            © 2024 SolarBangla Platform. Built on Google Cloud Platform.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default UserPanel;
