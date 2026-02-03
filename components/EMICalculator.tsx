import React, { useState, useEffect } from 'react';
import { Banknote, PieChart } from 'lucide-react';

const EMICalculator: React.FC = () => {
  const [amount, setAmount] = useState(300000);
  const [rate, setRate] = useState(9); // 9% interest
  const [tenure, setTenure] = useState(3); // 3 years
  const [emi, setEmi] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);

  useEffect(() => {
    // EMI Formula: [P x R x (1+R)^N]/[(1+R)^N-1]
    const r = rate / 12 / 100;
    const n = tenure * 12;
    const calcEmi = (amount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    
    setEmi(Math.round(calcEmi));
    setTotalInterest(Math.round((calcEmi * n) - amount));
  }, [amount, rate, tenure]);

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
          <Banknote size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Green Financing</h2>
          <p className="text-slate-500 text-sm">Calculate EMI for solar loans from partner banks</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-medium text-slate-700">Loan Amount (BDT)</label>
              <span className="text-sm font-bold text-emerald-600">৳{amount.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="50000"
              max="2000000"
              step="10000"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-medium text-slate-700">Interest Rate (%)</label>
              <span className="text-sm font-bold text-emerald-600">{rate}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="15"
              step="0.5"
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-medium text-slate-700">Loan Tenure (Years)</label>
              <span className="text-sm font-bold text-emerald-600">{tenure} Years</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={tenure}
              onChange={(e) => setTenure(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
          </div>
        </div>

        <div className="bg-slate-50 rounded-xl p-6 flex flex-col justify-center items-center text-center">
            <PieChart size={48} className="text-slate-300 mb-4" />
            <div className="mb-4">
                <span className="text-slate-500 text-sm uppercase tracking-wide">Monthly EMI</span>
                <div className="text-4xl font-bold text-slate-800 mt-1">
                    ৳{emi.toLocaleString()}
                </div>
            </div>
            
            <div className="w-full border-t border-slate-200 pt-4 flex justify-between text-sm">
                <div>
                    <span className="block text-slate-400">Total Interest</span>
                    <span className="font-semibold text-slate-700">৳{totalInterest.toLocaleString()}</span>
                </div>
                 <div>
                    <span className="block text-slate-400">Total Payable</span>
                    <span className="font-semibold text-slate-700">৳{(amount + totalInterest).toLocaleString()}</span>
                </div>
            </div>

             <button className="w-full mt-6 bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-lg font-medium transition-colors">
                Apply for Loan
            </button>
        </div>
      </div>
    </div>
  );
};

export default EMICalculator;
