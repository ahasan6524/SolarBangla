import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine, Area, AreaChart } from 'recharts';
import { TrendingUp, Wallet, ArrowRight } from 'lucide-react';

interface SavingsChartProps {
    systemSizeKw: number;
    initialInvestment: number;
}

const SavingsChart: React.FC<SavingsChartProps> = ({ systemSizeKw, initialInvestment }) => {
    // Generate 20-year projection data
    const generateData = () => {
        const data = [];
        let cumulativeGridCost = 0;
        let cumulativeSolarCost = initialInvestment;

        const monthlySavings = systemSizeKw * 120 * 10; // Approx 120 units/kW * 10 BDT/unit
        const annualSavings = monthlySavings * 12;
        const gridPriceIncrease = 1.05; // 5% annual increase in grid cost

        for (let year = 0; year <= 20; year++) {
            if (year > 0) {
                cumulativeGridCost += annualSavings * Math.pow(gridPriceIncrease, year - 1);
                // Solar maintenance is negligible for first 10 years, then small inverter replacement
                if (year === 10) cumulativeSolarCost += 50000;
            }

            data.push({
                year: `Year ${year}`,
                grid: Math.round(cumulativeGridCost),
                solar: Math.round(cumulativeSolarCost),
            });
        }
        return data;
    };

    const data = generateData();
    const paybackYear = data.find(d => d.grid >= d.solar)?.year || 'Year 20+';

    return (
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <div className="flex items-center gap-2 text-emerald-600 mb-1">
                        <TrendingUp size={20} />
                        <span className="text-xs font-bold uppercase tracking-wider">Financial Projection</span>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900">20-Year Cumulative Savings</h3>
                </div>
                <div className="bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100">
                    <span className="text-xs text-emerald-600 font-bold uppercase block italic">Payback Point</span>
                    <span className="text-lg font-bold text-slate-800">{paybackYear}</span>
                </div>
            </div>

            <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorGrid" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1} />
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorSolar" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} interval={4} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(val) => `৳${(val / 100000).toFixed(1)}L`} />
                        <Tooltip
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            formatter={(value: number) => [`৳${value.toLocaleString()}`, '']}
                        />
                        <Legend verticalAlign="top" height={36} />
                        <Area type="monotone" dataKey="grid" name="Cumulative Grid Cost" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorGrid)" />
                        <Area type="monotone" dataKey="solar" name="Cumulative Solar Cost" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSolar)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 pt-8 border-t border-slate-100">
                <div className="bg-slate-50 p-4 rounded-2xl">
                    <span className="text-xs text-slate-500 font-bold uppercase block mb-1">Total Net Savings</span>
                    <span className="text-2xl font-bold text-emerald-600">৳{((data[20].grid - data[20].solar) / 100000).toFixed(2)} Lakh</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl">
                    <span className="text-xs text-slate-500 font-bold uppercase block mb-1">Energy Independence</span>
                    <span className="text-2xl font-bold text-slate-800">95%</span>
                </div>
                <div className="flex items-center justify-end">
                    <button className="flex items-center gap-2 text-slate-900 font-bold hover:translate-x-1 transition-transform group">
                        Detailed Breakdown <ArrowRight size={20} className="text-emerald-500" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SavingsChart;
