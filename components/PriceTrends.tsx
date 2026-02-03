import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Info } from 'lucide-react';
import { PriceTrendData } from '../types';

const data: PriceTrendData[] = [
  { month: 'Jan', avgPrice: 72000, minPrice: 65000, maxPrice: 85000 },
  { month: 'Feb', avgPrice: 71500, minPrice: 64500, maxPrice: 84000 },
  { month: 'Mar', avgPrice: 71000, minPrice: 64000, maxPrice: 83000 },
  { month: 'Apr', avgPrice: 70000, minPrice: 63000, maxPrice: 82000 },
  { month: 'May', avgPrice: 69500, minPrice: 62500, maxPrice: 81000 },
  { month: 'Jun', avgPrice: 68000, minPrice: 61000, maxPrice: 79000 },
];

const PriceTrends: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 h-full">
      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="flex items-center gap-2 text-emerald-600 mb-1">
            <TrendingUp size={20} />
            <span className="text-xs font-bold uppercase tracking-wider">Market Intelligence</span>
          </div>
          <h3 className="text-xl font-bold text-slate-800">Price per kW Trend</h3>
          <p className="text-slate-500 text-sm">Average installation cost (BDT) over last 6 months</p>
        </div>
        <div className="p-2 bg-slate-50 rounded-full text-slate-400">
          <Info size={18} />
        </div>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(val) => `৳${val/1000}k`} />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              formatter={(value: number) => [`৳${value.toLocaleString()}`, 'Avg Price']}
            />
            <Area type="monotone" dataKey="avgPrice" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorPrice)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 flex justify-between text-sm text-slate-600 border-t border-slate-100 pt-4">
        <div>
          <span className="block text-xs text-slate-400">Current Avg</span>
          <span className="font-semibold text-emerald-600">৳68,000 / kW</span>
        </div>
         <div>
          <span className="block text-xs text-slate-400">YoY Change</span>
          <span className="font-semibold text-red-500">▼ 5.2%</span>
        </div>
      </div>
    </div>
  );
};

export default PriceTrends;
