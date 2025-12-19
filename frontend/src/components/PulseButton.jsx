import { motion } from 'framer-motion';
import { Mic, Square } from 'lucide-react';

export default function PulseButton({ isRecording, onToggle }) {
    return (
        <div className="relative flex items-center justify-center">
            {/* Ripple Effect */}
            {isRecording && (
                <>
                    <motion.div
                        className="absolute rounded-full bg-red-500 opacity-30"
                        initial={{ width: '100%', height: '100%' }}
                        animate={{ width: '200%', height: '200%', opacity: 0 }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    />
                    <motion.div
                        className="absolute rounded-full bg-red-500 opacity-20"
                        initial={{ width: '100%', height: '100%' }}
                        animate={{ width: '150%', height: '150%', opacity: 0 }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                    />
                </>
            )}

            <button
                onClick={onToggle}
                className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full text-white shadow-xl transition-all hover:scale-105 ${isRecording ? 'bg-red-500' : 'bg-primary'
                    }`}
            >
                {isRecording ? <Square size={32} fill="currentColor" /> : <Mic size={32} />}
            </button>
        </div>
    );
}
