import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Activity, Shield, Zap, Stethoscope, Brain, HeartPulse, Code, Cpu, Database, User, Linkedin, Github, Globe } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
import { Environment, Float } from '@react-three/drei';
import DNA from './DNA';

export default function LandingPage() {
    const navigate = useNavigate();
    const [scrollY, setScrollY] = useState(0);

    // Track scroll for 3D interaction (Normalized 0-1)
    useEffect(() => {
        const handleScroll = () => {
            const totalHeight = document.body.scrollHeight - window.innerHeight;
            setScrollY(window.scrollY / totalHeight);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="relative bg-slate-900 text-white selection:bg-sky-500/30">
            {/* 3D Background Layer (Fixed & Persistent) */}
            <div className="fixed inset-0 z-0">
                <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
                    <ambientLight intensity={0.2} />
                    <pointLight position={[10, 10, 10]} intensity={1} />
                    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                        <DNA scrollY={scrollY} />
                    </Float>
                    <Environment preset="city" />
                </Canvas>
            </div>

            {/* Hero Section */}
            <section className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1 }}
                    className="backdrop-blur-md p-10 rounded-[3rem] bg-slate-900/40 border border-white/5 shadow-2xl"
                >
                    <h1 className="bg-gradient-to-r from-sky-400 via-blue-500 to-purple-600 bg-clip-text text-7xl font-extrabold text-transparent md:text-9xl tracking-tighter filter drop-shadow-2xl">
                        VITALIS
                    </h1>
                    <p className="mt-6 text-xl text-slate-300 md:text-3xl font-light tracking-wide">
                        The Future of Personal Health Intelligence
                    </p>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                        className="mt-12"
                    >
                        <button
                            onClick={() => navigate('/app')}
                            className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-white px-10 py-5 text-xl font-bold text-slate-900 transition-all hover:scale-105 hover:bg-sky-50 shadow-[0_0_40px_-10px_rgba(56,189,248,0.5)] ring-4 ring-transparent hover:ring-sky-300/50"
                        >
                            <span className="relative z-10">Start Analysis</span>
                            <ArrowRight className="relative z-10 transition-transform group-hover:translate-x-1" />
                            <div className="absolute inset-0 -translate-x-[100%] bg-gradient-to-r from-transparent via-slate-200 to-transparent transition-transform duration-1000 group-hover:translate-x-[100%]" />
                        </button>
                    </motion.div>
                </motion.div>

                <div className="absolute bottom-10 animate-bounce text-slate-500">
                    <p className="text-sm uppercase tracking-widest mb-2 font-medium">Scroll to Explore</p>
                    <div className="w-[1px] h-12 bg-gradient-to-b from-slate-500 to-transparent mx-auto"></div>
                </div>
            </section>

            {/* Features Section */}
            <section className="relative z-10 py-32 px-4">
                <div className="max-w-6xl mx-auto">
                    <SectionHeader title="Intelligent Diagnosis" subtitle="Powered by Advanced AI" />
                    <div className="grid gap-8 md:grid-cols-3">
                        <FeatureCard
                            icon={<Brain size={40} className="text-purple-400" />}
                            title="Neural Reasoning"
                            desc="Llama-3.3 70B analyzes complex symptom patterns with medical-grade reasoning capabilities."
                            delay={0.1}
                        />
                        <FeatureCard
                            icon={<Stethoscope size={40} className="text-sky-400" />}
                            title="Voice Interface"
                            desc="Whisper v3 provides instant, accurate speech-to-text, understanding medical terminology effortlessly."
                            delay={0.2}
                        />
                        <FeatureCard
                            icon={<HeartPulse size={40} className="text-green-400" />}
                            title="Actionable Care"
                            desc="Receive immediate, step-by-step recovery plans, OTC recommendations, and urgency assessments."
                            delay={0.3}
                        />
                    </div>
                </div>
            </section>

            {/* How It Works Section (New) */}
            <section className="relative z-10 py-32 px-4 bg-slate-900/50 backdrop-blur-sm">
                <div className="max-w-6xl mx-auto">
                    <SectionHeader title="How It Works" subtitle="Simple, Fast, Secure" />
                    <div className="grid gap-12 md:grid-cols-3 text-center">
                        <StepCard number="01" title="Speak" desc="Describe your symptoms naturally using your voice." />
                        <StepCard number="02" title="Analyze" desc="Our AI processes your input against millions of medical data points." />
                        <StepCard number="03" title="Recover" desc="Get a personalized health report and start feeling better." />
                    </div>
                </div>
            </section>

            {/* Tech Stack Section (New) */}
            <section className="relative z-10 py-32 px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <SectionHeader title="Built With Modern Tech" subtitle="Engineering Excellence" />
                    <div className="flex flex-wrap justify-center gap-6 mt-12">
                        <TechBadge icon={<Cpu />} name="Groq LPU™" color="bg-orange-500/20 text-orange-300" />
                        <TechBadge icon={<Brain />} name="Llama 3.3" color="bg-blue-500/20 text-blue-300" />
                        <TechBadge icon={<Activity />} name="Whisper v3" color="bg-green-500/20 text-green-300" />
                        <TechBadge icon={<Code />} name="React + Vite" color="bg-cyan-500/20 text-cyan-300" />
                        <TechBadge icon={<Database />} name="Three.js" color="bg-purple-500/20 text-purple-300" />
                    </div>
                </div>
            </section>

            {/* Developer Section (New) */}
            <section className="relative z-10 py-32 px-4 mb-20">
                <div className="max-w-3xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 p-1 border border-white/10 shadow-2xl"
                    >
                        <div className="rounded-[1.3rem] bg-slate-900 p-8 md:p-12 text-center md:text-left md:flex items-center gap-10">
                            <div className="relative shrink-0 mx-auto md:mx-0">
                                <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-sky-400 to-purple-500 p-1">
                                    <div className="w-full h-full rounded-full bg-slate-800 flex items-center justify-center">
                                        <User size={64} className="text-slate-400" />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-3xl font-bold text-white mb-2">Developed by Shourya</h3>
                                <p className="text-sky-400 font-medium mb-4">Full Stack AI Engineer</p>
                                <p className="text-slate-400 leading-relaxed mb-6">
                                    Passionate about building AI solutions that solve real-world problems.
                                    Specializing in Generative AI, agents, and modern web architectures.
                                </p>
                                <div className="flex gap-4 justify-center md:justify-start">
                                    <SocialBtn icon={<Github size={20} />} />
                                    <SocialBtn icon={<Linkedin size={20} />} />
                                    <SocialBtn icon={<Globe size={20} />} />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="relative z-10 py-8 text-center text-slate-600 text-sm">
                <p>© 2024 Vitalis AI. Not a replacement for professional medical advice.</p>
            </footer>
        </div>
    );
}

function SectionHeader({ title, subtitle }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
        >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">{title}</h2>
            <div className="w-20 h-1 bg-sky-500 mx-auto rounded-full mb-4"></div>
            <p className="text-xl text-slate-400">{subtitle}</p>
        </motion.div>
    )
}

function FeatureCard({ icon, title, desc, delay }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay }}
            className="group relative p-8 rounded-3xl bg-slate-800/40 border border-white/5 overflow-hidden hover:bg-slate-800/60 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-sky-500/10"
        >
            <div className="relative z-10">
                <div className="mb-6 inline-flex p-4 rounded-2xl bg-white/5 border border-white/10 shadow-lg group-hover:bg-sky-500/20 group-hover:border-sky-500/30 transition-colors">
                    {icon}
                </div>
                <h3 className="text-2xl font-bold mb-3 text-white group-hover:text-sky-400 transition-colors">{title}</h3>
                <p className="text-slate-400 leading-relaxed text-lg">{desc}</p>
            </div>
        </motion.div>
    )
}

function StepCard({ number, title, desc }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative p-6"
        >
            <div className="text-8xl font-black text-slate-800/50 absolute top-0 left-1/2 -translate-x-1/2 -z-10 select-none">
                {number}
            </div>
            <h3 className="text-2xl font-bold text-white mb-2 mt-8">{title}</h3>
            <p className="text-slate-400">{desc}</p>
        </motion.div>
    )
}

function TechBadge({ icon, name, color }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className={`flex items-center gap-2 px-6 py-3 rounded-full border border-white/5 ${color} font-bold`}
        >
            {icon}
            <span>{name}</span>
        </motion.div>
    )
}

function SocialBtn({ icon }) {
    return (
        <button className="p-3 rounded-full bg-white/5 hover:bg-white/20 hover:text-sky-400 transition-colors border border-white/5">
            {icon}
        </button>
    )
}
