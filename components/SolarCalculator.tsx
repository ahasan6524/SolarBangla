import React, { useState } from 'react';
import { Sun, Calculator, CheckCircle, AlertCircle, CloudLightning, Home, Trash2, Plus, Zap } from 'lucide-react';
import { SolarCalculationInput, SolarCalculationResult } from '../types';
import { invokeSolarCalculator } from '../services/cloudSimulator';

interface SolarCalculatorProps {
  onCalculate: (input: SolarCalculationInput, result: SolarCalculationResult) => void;
}

interface Appliance {
  id: string;
  name: string;
  quantity: number;
  power: number; // Watts
  hours: number; // Daily usage
}

const DEFAULT_APPLIANCES: Appliance[] = [
  { id: '1', name: 'Ceiling Fan', quantity: 3, power: 75, hours: 10 },
  { id: '2', name: 'LED Light', quantity: 5, power: 15, hours: 6 },
  { id: '3', name: 'Refrigerator', quantity: 1, power: 150, hours: 24 },
  { id: '4', name: 'TV', quantity: 1, power: 100, hours: 4 },
];

const SolarCalculator: React.FC<SolarCalculatorProps> = ({ onCalculate }) => {
  const [mode, setMode] = useState<'BASIC' | 'ADVANCED'>('BASIC');
  const [appliances, setAppliances] = useState<Appliance[]>(DEFAULT_APPLIANCES);

  const [inputs, setInputs] = useState<SolarCalculationInput>({
    monthlyBill: 3000,
    roofArea: 500,
    location: 'Dhaka',
    isNetMetering: true,
  });

  const [loading, setLoading] = useState(false);

  // Advanced Mode Logic
  const addAppliance = () => {
    const newAppliance: Appliance = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'New Appliance',
      quantity: 1,
      power: 60,
      hours: 5
    };
    setAppliances([...appliances, newAppliance]);
  };

  const removeAppliance = (id: string) => {
    setAppliances(appliances.filter(a => a.id !== id));
  };

  const updateAppliance = (id: string, field: keyof Appliance, value: any) => {
    setAppliances(appliances.map(a =>
      a.id === id ? { ...a, [field]: value } : a
    ));
  };

  const handleCalculate = async () => {
    setLoading(true);

    // Logic for Advanced Mode overrides monthlyBill
    let calcInputs = { ...inputs };

    if (mode === 'ADVANCED') {
      const totalDailyWh = appliances.reduce((sum, app) => sum + (app.quantity * app.power * app.hours), 0);
      // Convert Daily Wh to Monthly Bill equivalent for the cloud simulator
      // Logic: Daily Wh -> Monthly kWh -> Bill (approx 10 BDT/kWh)
      const monthlyKwh = (totalDailyWh * 30) / 1000;
      const estimatedBill = monthlyKwh * 10; // Approx rate
      calcInputs.monthlyBill = Math.round(estimatedBill);
    }

    try {
      // Trigger Cloud Function
      const result = await invokeSolarCalculator(calcInputs);
      onCalculate(calcInputs, result);
    } catch (error) {
      console.error("Cloud Function failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100 relative overflow-hidden">
      {/* Cloud Decorator */}
      <div className="absolute top-0 right-0 p-4 opacity-5">
        <CloudLightning size={120} />
      </div>

      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className="p-3 bg-amber-100 rounded-lg text-amber-600">
          <Calculator size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Cloud Solar Estimator</h2>
          <p className="text-slate-500 text-sm">Powered by Google Cloud Functions & Real-time Data</p>
        </div>
      </div>

      {/* Mode Toggle */}
      <div className="flex justify-center mb-8 relative z-10">
        <div className="bg-slate-100 p-1 rounded-xl inline-flex">
          <button
            onClick={() => setMode('BASIC')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'BASIC' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Basic Calculator
          </button>
          <button
            onClick={() => setMode('ADVANCED')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'ADVANCED' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Advanced Mode
          </button>
        </div>
      </div>

      {mode === 'BASIC' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Electricity Bill (BDT)</label>
            <input
              type="number"
              value={inputs.monthlyBill}
              onChange={(e) => setInputs({ ...inputs, monthlyBill: Number(e.target.value) })}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
            <p className="text-xs text-slate-400 mt-1">Used to calc daily kWh demand</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Available Roof Area (Sq Ft)</label>
            <input
              type="number"
              value={inputs.roofArea}
              onChange={(e) => setInputs({ ...inputs, roofArea: Number(e.target.value) })}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-2">Location (District or Specific Address)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputs.location}
                onChange={(e) => setInputs({ ...inputs, location: e.target.value })}
                className="flex-1 px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                placeholder="Enter your location..."
              />
              <button
                onClick={async () => {
                  try {
                    const { getCurrentLocation, getAddressFromCoords } = await import('../services/mapService');
                    const coords = await getCurrentLocation();
                    const address = await getAddressFromCoords(coords.lat, coords.lng);
                    setInputs({ ...inputs, location: address });

                    // Fetch weather for this location
                    const { fetchCurrentWeather } = await import('../services/weatherService');
                    const weather = await fetchCurrentWeather(coords.lat, coords.lng);
                    console.log('Current Weather:', weather);
                    // We could store weather in state to show info to user
                  } catch (err) {
                    console.error('Location error:', err);
                  }
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors flex items-center gap-2"
                title="Use Current Location"
              >
                <Sun size={18} className="text-amber-500" />
                <span className="hidden sm:inline">Auto-Detect</span>
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-1">Precise location improves solar irradiance estimates.</p>
          </div>

          <div className="flex items-center pt-8">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={inputs.isNetMetering}
                onChange={(e) => setInputs({ ...inputs, isNetMetering: e.target.checked })}
                className="w-5 h-5 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
              />
              <span className="ml-3 text-slate-700 font-medium">Enable Net Metering</span>
            </label>
          </div>
        </div>
      ) : (
        <div className="relative z-10 space-y-6">
          <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
            <div className="grid grid-cols-12 gap-2 bg-slate-100 p-3 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <div className="col-span-4">Appliance</div>
              <div className="col-span-2 text-center">Qty</div>
              <div className="col-span-2 text-center">Watts</div>
              <div className="col-span-3 text-center">Hours/Day</div>
              <div className="col-span-1"></div>
            </div>
            <div className="divide-y divide-slate-100">
              {appliances.map((app) => (
                <div key={app.id} className="grid grid-cols-12 gap-2 p-3 items-center hover:bg-white transition-colors">
                  <div className="col-span-4">
                    <input
                      type="text"
                      value={app.name}
                      onChange={(e) => updateAppliance(app.id, 'name', e.target.value)}
                      className="w-full bg-transparent font-medium text-slate-700 outline-none placeholder-slate-400"
                      placeholder="Appliance Name"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      value={app.quantity}
                      min={1}
                      onChange={(e) => updateAppliance(app.id, 'quantity', Number(e.target.value))}
                      className="w-full text-center bg-slate-100 rounded p-1 text-sm font-bold text-slate-700 outline-none focus:ring-1 ring-emerald-500"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      value={app.power}
                      min={1}
                      onChange={(e) => updateAppliance(app.id, 'power', Number(e.target.value))}
                      className="w-full text-center bg-slate-100 rounded p-1 text-sm font-bold text-slate-700 outline-none focus:ring-1 ring-emerald-500"
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      value={app.hours}
                      min={0}
                      max={24}
                      onChange={(e) => updateAppliance(app.id, 'hours', Number(e.target.value))}
                      className="w-full text-center bg-slate-100 rounded p-1 text-sm font-bold text-slate-700 outline-none focus:ring-1 ring-emerald-500"
                    />
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <button
                      onClick={() => removeAppliance(app.id)}
                      className="text-slate-300 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 bg-slate-50 border-t border-slate-200">
              <button
                onClick={addAppliance}
                className="flex items-center gap-2 text-sm font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
              >
                <Plus size={16} /> Add Appliance
              </button>
            </div>
          </div>

          <div className="flex gap-4 p-4 bg-emerald-50 rounded-xl border border-emerald-100">
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full h-fit">
              <Zap size={24} />
            </div>
            <div>
              <h4 className="font-bold text-emerald-900">Total Daily Energy</h4>
              <div className="text-2xl font-bold text-emerald-700">
                {(appliances.reduce((sum, app) => sum + (app.quantity * app.power * app.hours), 0) / 1000).toFixed(2)} kWh
              </div>
              <p className="text-xs text-emerald-600/80">
                Based on your inputs, we will calculate the system size needed to generate this daily amount.
              </p>
            </div>
          </div>

          {/* Common Inputs using the same state but shown in different layout if needed */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Location</label>
              <select
                value={inputs.location}
                onChange={(e) => setInputs({ ...inputs, location: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-slate-200 outline-none bg-white"
              >
                <option value="Dhaka">Dhaka</option>
                <option value="Chittagong">Chittagong</option>
                <option value="Sylhet">Sylhet</option>
                <option value="Rajshahi">Rajshahi</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Roof Area (Sq Ft)</label>
              <input
                type="number"
                value={inputs.roofArea}
                onChange={(e) => setInputs({ ...inputs, roofArea: Number(e.target.value) })}
                className="w-full px-4 py-3 rounded-lg border border-slate-200 outline-none"
              />
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 relative z-10">
        <button
          onClick={handleCalculate}
          disabled={loading}
          className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold py-4 rounded-xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <span className="flex items-center gap-2 animate-pulse">
              <CloudLightning size={20} /> Invoking Cloud Function...
            </span>
          ) : (
            <>
              <Sun size={20} /> Calculate Requirement
            </>
          )}
        </button>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
        <AlertCircle size={14} />
        <span>Price ranges aggregated from real-time installer quotes via Firestore.</span>
      </div>
    </div>
  );
};

export default SolarCalculator;
