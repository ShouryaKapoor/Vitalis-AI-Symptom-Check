import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Pill, AlertTriangle, CheckCircle, HeartPulse, ClipboardList, Maximize2, X, FileText, Calendar, User, Download, ChevronRight } from 'lucide-react';

export default function ReportCard({ data }) {
    const [isExpanded, setIsExpanded] = useState(false);

    // Handle both naming conventions from LLM (recommended_action vs recommended_actions, etc.)
    const summary = data?.summary || "No summary available";
    const differential_diagnosis = data?.differential_diagnosis || [];
    const recommended_action = data?.recommended_action || data?.recommended_actions?.join(". ") || "Follow up with a healthcare provider.";
    const otc_medications = data?.otc_medications || data?.medications || [];
    const lifestyle_advice = data?.lifestyle_advice || "Maintain a healthy lifestyle with balanced diet and adequate rest.";
    const urgency_level = data?.urgency_level || "Home Care";

    const isEmergency = urgency_level?.toLowerCase().includes('emergency');
    const isDoctor = urgency_level?.toLowerCase().includes('consult');
    const urgencyColor = isEmergency ? 'red' : isDoctor ? 'yellow' : 'emerald';

    return (
        <>
            {/* Inline Chat Card (Restored Detailed View) */}
            <motion.div
                layoutId={`report-${summary.substring(0, 10)}`}
                className="mt-4 w-full overflow-hidden rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-left relative group"
            >
                <div className={`p-4 text-center font-bold uppercase tracking-wider bg-${urgencyColor}-500/80 text-white flex justify-between items-center`}>
                    <span>{urgency_level}</span>
                    <button
                        onClick={() => setIsExpanded(true)}
                        className="p-1 rounded-full hover:bg-white/20 transition-colors"
                        title="View Full Dashboard"
                    >
                        <Maximize2 size={18} />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Summary */}
                    <div>
                        <h3 className="flex items-center text-sm font-semibold text-primary mb-2">
                            <ClipboardList className="mr-2" size={16} /> Clinical Summary
                        </h3>
                        <p className="text-slate-300 text-sm leading-relaxed">{summary}</p>
                    </div>

                    {/* Differential Diagnosis (Preview) */}
                    <div>
                        <h3 className="flex items-center text-sm font-semibold text-primary mb-2">
                            <Activity className="mr-2" size={16} /> Potential Conditions
                        </h3>
                        <div className="space-y-2">
                            {differential_diagnosis.slice(0, 2).map((item, idx) => (
                                <div key={idx} className="relative overflow-hidden rounded-lg bg-white/5 p-2 px-3 border border-white/10">
                                    <div className="flex justify-between items-center">
                                        <span className="font-bold text-slate-200 text-sm">{item.condition}</span>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${item.probability === 'High' ? 'bg-red-500/20 text-red-200' : 'bg-blue-500/20 text-blue-200'
                                            }`}>{item.probability}</span>
                                    </div>
                                </div>
                            ))}
                            {differential_diagnosis.length > 2 && (
                                <p className="text-xs text-slate-500 text-center italic">+ {differential_diagnosis.length - 2} more (See Full Report)</p>
                            )}
                        </div>
                    </div>

                    {/* Action Plan (Preview) */}
                    <div>
                        <h3 className="flex items-center text-sm font-semibold text-primary mb-2">
                            <CheckCircle className="mr-2" size={16} /> Recommended Action
                        </h3>
                        <div className="rounded-lg bg-white/5 p-3 text-slate-300 text-sm">
                            {recommended_action}
                        </div>
                    </div>

                    <button
                        onClick={() => setIsExpanded(true)}
                        className="w-full py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
                    >
                        <FileText size={16} /> Open Detailed Dashboard
                    </button>
                </div>
            </motion.div>

            {/* Full Screen Modal */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-xl p-4 overflow-y-auto"
                    >
                        <motion.div
                            layoutId={`report-${summary.substring(0, 10)}`}
                            className="w-full max-w-5xl bg-slate-900 rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            {/* Header */}
                            <div className="p-6 border-b border-white/10 flex justify-between items-start bg-slate-800/50">
                                <div>
                                    <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                                        <Activity className="text-primary" /> Comprehensive Medical Report
                                    </h2>
                                    <div className="flex gap-4 text-slate-400 text-sm">
                                        <span className="flex items-center gap-1"><Calendar size={14} /> {new Date().toLocaleDateString()}</span>
                                        <span className="flex items-center gap-1"><User size={14} /> Vitalis AI Consultant</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsExpanded(false)}
                                    className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-slate-300 hover:text-white"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Scrollable Content */}
                            <div className="overflow-y-auto p-8 space-y-8 custom-scrollbar">

                                {/* Urgency Alert */}
                                <div className={`p-4 rounded-xl border border-${urgencyColor}-500/30 bg-${urgencyColor}-500/10 flex items-start gap-4`}>
                                    <AlertTriangle className={`text-${urgencyColor}-400 shrink-0 mt-1`} />
                                    <div>
                                        <h3 className={`text-lg font-bold text-${urgencyColor}-400 uppercase`}>Urgency Level: {urgency_level}</h3>
                                        <p className="text-slate-300 text-sm mt-1">Based on provided symptoms, this is the recommended level of care.</p>
                                    </div>
                                </div>

                                {/* Clinical Summary */}
                                <section>
                                    <h3 className="text-xl font-semibold text-primary mb-4 flex items-center gap-2">
                                        <ClipboardList /> Clinical Summary
                                    </h3>
                                    <div className="bg-white/5 p-6 rounded-2xl border border-white/10 text-slate-200 leading-relaxed text-lg">
                                        {summary}
                                    </div>
                                </section>

                                <div className="grid md:grid-cols-2 gap-8">
                                    {/* Differential Diagnosis */}
                                    <section>
                                        <h3 className="text-xl font-semibold text-primary mb-4 flex items-center gap-2">
                                            <Activity /> Differential Diagnosis
                                        </h3>
                                        <div className="space-y-4">
                                            {differential_diagnosis.map((item, idx) => (
                                                <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/10">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <span className="font-bold text-white text-lg">{item.condition}</span>
                                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${item.probability === 'High' ? 'bg-red-500/20 text-red-300' : 'bg-blue-500/20 text-blue-300'
                                                            }`}>
                                                            {item.probability}
                                                        </span>
                                                    </div>
                                                    <p className="text-slate-400 text-sm">{item.reasoning}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    {/* Recommended Action */}
                                    <section className="space-y-8">
                                        <div>
                                            <h3 className="text-xl font-semibold text-primary mb-4 flex items-center gap-2">
                                                <CheckCircle /> Action Plan
                                            </h3>
                                            <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl text-emerald-100 text-lg">
                                                {recommended_action}
                                            </div>
                                        </div>

                                        {otc_medications.length > 0 && (
                                            <div>
                                                <h3 className="text-xl font-semibold text-primary mb-4 flex items-center gap-2">
                                                    <Pill /> Suggested Medications
                                                </h3>
                                                <div className="space-y-3">
                                                    {otc_medications.map((med, idx) => (
                                                        <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                                                            <div className="mt-1 p-2 rounded-lg bg-blue-500/20 text-blue-300">
                                                                <Pill size={20} />
                                                            </div>
                                                            <div>
                                                                <div className="font-bold text-white text-lg">{med.name}</div>
                                                                <div className="text-sm text-slate-400">{med.usage}</div>
                                                                <div className="text-xs text-slate-500 mt-1 italic">{med.purpose}</div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </section>
                                </div>

                                {/* Lifestyle */}
                                <section>
                                    <h3 className="text-xl font-semibold text-primary mb-4 flex items-center gap-2">
                                        <HeartPulse /> Lifestyle & Home Care
                                    </h3>
                                    <div className="bg-white/5 p-6 rounded-2xl border border-white/10 text-slate-300 border-l-4 border-l-primary leading-relaxed">
                                        {lifestyle_advice}
                                    </div>
                                </section>
                            </div>

                            {/* Footer Actions */}
                            <div className="p-6 border-t border-white/10 bg-slate-800/50 flex justify-end gap-4">
                                <button className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium flex items-center gap-2 transition-colors">
                                    <Download size={18} /> Download Results
                                </button>
                                <button
                                    onClick={() => setIsExpanded(false)}
                                    className="px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold transition-colors shadow-lg shadow-primary/20"
                                >
                                    Return to Consultation
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
