import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useUser } from "@clerk/clerk-react";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line
} from 'recharts';
import { Activity, AlertTriangle, FileText, Calendar, HeartPulse } from 'lucide-react';

const MOCK_STATS = [
    { name: 'Mon', urgency: 20 },
    { name: 'Tue', urgency: 45 },
    { name: 'Wed', urgency: 30 },
    { name: 'Thu', urgency: 80 },
    { name: 'Fri', urgency: 50 },
    { name: 'Sat', urgency: 10 },
    { name: 'Sun', urgency: 15 },
];

const MOCK_REPORTS = [
    { id: 1, date: "2024-05-10", summary: "Headache and mild nausea", urgency: "Low" },
    { id: 2, date: "2024-05-12", summary: "Sharp chest pain left side", urgency: "High" },
    { id: 3, date: "2024-05-15", summary: "Seasonal allergy symptoms", urgency: "Low" },
    { id: 4, date: "2024-05-20", summary: "Back pain after lifting", urgency: "Medium" },
];

const StatCard = ({ icon: Icon, title, value, color }) => (
    <div className="bg-slate-800/50 p-6 rounded-2xl border border-white/5 backdrop-blur-sm">
        <div className="flex justify-between items-start">
            <div>
                <p className="text-slate-400 text-sm font-medium">{title}</p>
                <h4 className="text-2xl font-bold text-white mt-2">{value}</h4>
            </div>
            <div className={`p-3 rounded-xl bg-${color}-500/10 text-${color}-500`}>
                <Icon size={24} />
            </div>
        </div>
    </div>
);

export default function Dashboard() {
    return (
        <div className="min-h-screen bg-slate-950 text-white p-8 pb-32">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <Activity className="text-primary" />
                        Health Dashboard
                    </h1>
                    <p className="text-slate-400 mt-2">Overview of your recent consultations and health trends.</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard icon={FileText} title="Total Consultations" value="12" color="blue" />
                    <StatCard icon={AlertTriangle} title="High Urgency Reports" value="3" color="red" />
                    <StatCard icon={HeartPulse} title="Health Score" value="85%" color="emerald" />
                    <StatCard icon={Calendar} title="Last Checkup" value="2 Days Ago" color="purple" />
                </div>

                {/* Analytics Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Chart */}
                    <div className="lg:col-span-2 bg-slate-900/50 p-6 rounded-3xl border border-white/10">
                        <h3 className="text-lg font-bold mb-6">Symptom Severity Trend</h3>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={MOCK_STATS}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                                    <XAxis dataKey="name" stroke="#94a3b8" />
                                    <YAxis stroke="#94a3b8" />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                                        itemStyle={{ color: '#fff' }}
                                    />
                                    <Line type="monotone" dataKey="urgency" stroke="#38bdf8" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Recent History List */}
                    <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/10">
                        <h3 className="text-lg font-bold mb-4">Recent Reports</h3>
                        <div className="space-y-4">
                            {MOCK_REPORTS.map((report) => (
                                <div key={report.id} className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5 cursor-pointer group">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-xs text-slate-500 font-mono">{report.date}</span>
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${report.urgency === 'High' ? 'bg-red-500/20 text-red-400' :
                                            report.urgency === 'Medium' ? 'bg-orange-500/20 text-orange-400' :
                                                'bg-emerald-500/20 text-emerald-400'
                                            }`}>
                                            {report.urgency}
                                        </span>
                                    </div>
                                    <p className="text-sm font-medium text-slate-200 group-hover:text-primary transition-colors line-clamp-2">
                                        {report.summary}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-4 py-2 text-sm text-slate-400 hover:text-white transition-colors border border-dashed border-slate-700 rounded-lg hover:border-slate-500">
                            View All History
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
