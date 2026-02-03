import React from 'react';
import { CheckCircle2, Circle, Clock, MapPin, ClipboardList, ShieldCheck, Sun } from 'lucide-react';

export type ProjectStep = 'SURVEY' | 'QUOTATION' | 'FINANCING' | 'INSTALLATION' | 'COMMISSIONING';

interface ProjectStatusProps {
    currentStep: ProjectStep;
}

const STEPS = [
    { id: 'SURVEY', label: 'Site Survey', icon: MapPin, desc: 'Installer visits your home to measure roof area and sun exposure.' },
    { id: 'QUOTATION', label: 'Final Quotation', icon: ClipboardList, desc: 'Detailed technical specification and final price agreement.' },
    { id: 'FINANCING', label: 'Bank Approval', icon: Clock, desc: 'Processing your green loan application with partner banks.' },
    { id: 'INSTALLATION', label: 'Installation', icon: Sun, desc: 'Mounting panels, wiring inverters, and connecting to the grid.' },
    { id: 'COMMISSIONING', label: 'Official Launch', icon: ShieldCheck, desc: 'Final inspection and system activation.' },
];

const ProjectStatus: React.FC<ProjectStatusProps> = ({ currentStep }) => {
    const currentIndex = STEPS.findIndex(s => s.id === currentStep);

    return (
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
            <h3 className="text-2xl font-bold text-slate-900 mb-8">Installation Journey</h3>

            <div className="space-y-8">
                {STEPS.map((step, index) => {
                    const isCompleted = index < currentIndex;
                    const isActive = index === currentIndex;
                    const Icon = step.icon;

                    return (
                        <div key={step.id} className="flex gap-4 relative">
                            {/* Connector Line */}
                            {index !== STEPS.length - 1 && (
                                <div className={`absolute left-6 top-10 w-0.5 h-12 ${isCompleted ? 'bg-emerald-500' : 'bg-slate-100'}`}></div>
                            )}

                            <div className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${isCompleted ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' :
                                    isActive ? 'bg-slate-900 text-white shadow-lg animate-pulse' :
                                        'bg-slate-50 text-slate-300 border border-slate-100'
                                }`}>
                                {isCompleted ? <CheckCircle2 size={24} /> : <Icon size={24} />}
                            </div>

                            <div className="pt-1">
                                <h4 className={`font-bold transition-colors ${isActive ? 'text-slate-900' : isCompleted ? 'text-emerald-600' : 'text-slate-400'}`}>
                                    {step.label}
                                </h4>
                                <p className={`text-sm mt-1 leading-relaxed transition-colors ${isActive ? 'text-slate-600' : 'text-slate-400'}`}>
                                    {step.desc}
                                </p>

                                {isActive && (
                                    <div className="mt-4 flex items-center gap-2 bg-slate-900 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider w-fit">
                                        <Clock size={12} /> Currently In Progress
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ProjectStatus;
