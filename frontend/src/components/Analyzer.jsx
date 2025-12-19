import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Send, StopCircle, Bot, User, Paperclip, FileText, Sparkles, X } from 'lucide-react';
import { useUser, UserButton } from "@clerk/clerk-react";
import ReportCard from './ReportCard';

export default function Analyzer() {
    const { user } = useUser();

    // State
    const [messages, setMessages] = useState([]);

    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [liveTranscript, setLiveTranscript] = useState(""); // Placeholder for real-time
    const [inputText, setInputText] = useState("");
    const [attachedFile, setAttachedFile] = useState(null);

    // Refs
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const bottomRef = useRef(null);
    const fileInputRef = useRef(null);

    // Auto-scroll
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, liveTranscript, isProcessing]);

    // --- Audio Logic ---
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            audioChunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (event) => {
                if (event.data.size > 0) audioChunksRef.current.push(event.data);
            };

            mediaRecorderRef.current.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp4' }); // Use m4a/mp4 for consistency
                handleSend(audioBlob);
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (error) {
            console.error("Error accessing microphone:", error);
            alert("Could not access microphone.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    // --- Text/File Logic ---
    const handleSendText = () => {
        if (!inputText.trim() && !attachedFile) return;
        handleSend(null, inputText, attachedFile);
        setInputText("");
        setAttachedFile(null);
    };

    // --- Main Send Logic ---
    const handleSend = async (audioBlob, text = null, doc = null) => {
        // Optimistic UI Update
        if (text || doc) {
            let displayContent = text || "";
            if (doc) {
                displayContent += "\n[Attached: " + doc.name + "]";
            }
            setMessages(prev => [...prev, { role: 'user', content: displayContent }]);
        }

        setIsProcessing(true);

        try {
            // OPTIMISTIC UPDATE FOR AUDIO
            let tempAudioMsgId = null;
            if (audioBlob) {
                tempAudioMsgId = Date.now();
                setMessages(prev => [...prev, {
                    id: tempAudioMsgId,
                    role: 'user',
                    content: "🎤 Processing audio input...",
                    isTemp: true
                }]);
            }

            const formData = new FormData();
            if (audioBlob) formData.append('audio', audioBlob, 'recording.m4a');
            if (doc) formData.append('document', doc);
            if (text) formData.append('text', text);

            // Filter out temp messages for history
            const historyPayload = messages.filter(m => !m.isTemp).map(m => ({
                role: m.role,
                content: typeof m.content === 'string' ? m.content :
                    (m.content.type === 'question' ? m.content.content : "Medical Report Generated")
            }));

            formData.append('history', JSON.stringify(historyPayload));
            formData.append('user_id', user ? user.id : "guest_user");

            // No Session ID needed anymore

            const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/chat`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.detail || 'Server Error');
            }

            const data = await response.json();

            // REPLACE TEMP AUDIO MSG with Transcript
            if (audioBlob && tempAudioMsgId) {
                setMessages(prev => prev.map(m =>
                    m.id === tempAudioMsgId ? { role: 'user', content: data.user_transcription } : m
                ));
            } else if (audioBlob) {
                // Fallback if ID somehow lost
                setMessages(prev => [...prev, { role: 'user', content: data.user_transcription }]);
            }

            // Safer Parsing Logic
            let aiContent;
            if (typeof data.ai_response === 'object') {
                aiContent = data.ai_response;
            } else {
                try {
                    aiContent = JSON.parse(data.ai_response);
                } catch (e) {
                    aiContent = { type: 'question', content: data.ai_response };
                }
            }

            setMessages(prev => [...prev, { role: 'assistant', content: aiContent }]);

            // TTS
            if (aiContent && aiContent.content) {
                speak(aiContent.type === 'question' ? aiContent.content : (aiContent.summary || "Here is your report."));
            }

        } catch (error) {
            console.error("Chat Error:", error);
            // alert("Error: " + error.message); // Don't block UI with alert
            setMessages(prev => [...prev, { role: 'assistant', content: { type: 'question', content: "I encountered an error processing that. Please try again." } }]);
        } finally {
            setIsProcessing(false);
        }
    };

    // --- TTS helper ---
    const speak = (text) => {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            const voices = window.speechSynthesis.getVoices();
            // Try to find a nice English voice
            const preferredVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Female'))) || voices[0];
            if (preferredVoice) utterance.voice = preferredVoice;
            window.speechSynthesis.speak(utterance);
        }
    };

    const handleFileSelect = (e) => {
        if (e.target.files?.[0]) {
            setAttachedFile(e.target.files[0]);
        }
    };

    return (
        <div className="flex h-screen bg-slate-900 text-white overflow-hidden font-sans">
            {/* Main Content */}
            <div className="flex-1 flex flex-col relative w-full h-full">

                {/* Header */}
                <div className="flex items-center justify-between p-4 px-6 border-b border-white/5 bg-slate-900/50 backdrop-blur-md z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20">
                            <Bot size={20} className="text-white" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg text-white">Vitalis Consultant</h1>
                            <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span className="text-xs text-emerald-400 font-medium tracking-wide">Online</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <UserButton appearance={{ elements: { avatarBox: "w-8 h-8 ring-2 ring-white/10" } }} />
                        <button className="p-2 rounded-full hover:bg-white/5 transition-colors text-slate-400 hover:text-white" title="Exit to Landing">
                            <X size={20} onClick={() => window.location.href = '/'} />
                        </button>
                    </div>

                </div>

                {/* Chat Area */}
                <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 custom-scrollbar bg-slate-950">
                    <div className="mx-auto max-w-3xl space-y-6 pb-4">

                        {messages.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-full pt-12 text-center opacity-50">
                                <div className="p-4 bg-white/5 rounded-full mb-4">
                                    <Sparkles size={32} className="text-primary" />
                                </div>
                                <h3 className="text-xl font-medium text-white mb-2">How can I help you today?</h3>
                                <p className="text-slate-400 max-w-md">I can analyze symptoms, review medical reports, or provide general health advice.</p>
                            </div>
                        )}

                        {messages.map((msg, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`flex max-w-[85%] items-end gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                    {/* Avatar */}
                                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-lg ${msg.role === 'user' ? 'bg-primary' : 'bg-slate-800 border border-white/10'}`}>
                                        {msg.role === 'user' ? <User size={14} /> : <Bot size={14} className="text-emerald-400" />}
                                    </div>

                                    <div className="space-y-1">
                                        {/* Name Label */}
                                        <span className={`text-[10px] font-medium text-slate-500 ml-1 ${msg.role === 'user' ? 'text-right block mr-1' : ''}`}>
                                            {msg.role === 'user' ? 'You' : 'Vitalis'}
                                        </span>

                                        {/* Bubble */}
                                        {msg.role === 'user' && (
                                            <div className="rounded-2xl rounded-tr-sm bg-gradient-to-br from-primary to-blue-600 px-5 py-3 text-white shadow-md shadow-primary/10 text-[15px] leading-relaxed">
                                                {typeof msg.content === 'string' ? msg.content : "Message format error"}
                                            </div>
                                        )}

                                        {msg.role === 'assistant' && msg.content.type === 'question' && (
                                            <div className="rounded-2xl rounded-tl-sm bg-slate-800 px-5 py-3 text-slate-200 shadow-sm border border-white/5 text-[15px] leading-relaxed">
                                                {msg.content.content}
                                            </div>
                                        )}

                                        {msg.role === 'assistant' && msg.content.type === 'report' && (
                                            <ReportCard data={msg.content} />
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}

                        {/* Loading Indicator */}
                        {isProcessing && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 border border-white/10">
                                        <Sparkles size={14} className="text-emerald-400 animate-spin-slow" />
                                    </div>
                                    <div className="flex gap-1 rounded-2xl rounded-tl-sm bg-slate-800 px-4 py-3 border border-white/5">
                                        <span className="block h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400"></span>
                                        <span className="block h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 delay-100"></span>
                                        <span className="block h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 delay-200"></span>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                        <div ref={bottomRef} />
                    </div>
                </div>

                {/* Improved Input Bar */}
                <div className="p-4 bg-slate-900 border-t border-white/10">
                    <div className="mx-auto max-w-3xl relative">
                        {/* Attached File Preview */}
                        <AnimatePresence>
                            {attachedFile && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="absolute -top-12 left-0 flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-full border border-white/10 shadow-lg"
                                >
                                    <FileText size={14} className="text-sky-400" />
                                    <span className="text-xs text-white max-w-[200px] truncate">{attachedFile.name}</span>
                                    <button onClick={() => setAttachedFile(null)} className="hover:text-red-400 transition-colors">
                                        <X size={14} />
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="flex items-end gap-2 bg-slate-800/50 p-2 rounded-3xl border border-white/10 shadow-inner focus-within:ring-2 focus-within:ring-primary/50 transition-all">
                            {/* Attach Button */}
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="p-3 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors shrink-0"
                                title="Attach Document"
                            >
                                <Paperclip size={20} />
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileSelect}
                                    className="hidden"
                                    accept=".pdf,.txt,.doc,.docx"
                                />
                            </button>

                            {/* Text Input */}
                            <textarea
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSendText();
                                    }
                                }}
                                placeholder="Type your symptoms or upload a report..."
                                className="w-full bg-transparent text-white placeholder-slate-500 text-[15px] resize-none py-3 max-h-32 focus:outline-none custom-scrollbar"
                                rows={1}
                            />

                            {/* Record / Send Button */}
                            {inputText || attachedFile ? (
                                <button
                                    onClick={handleSendText}
                                    className="p-3 bg-primary hover:bg-primary/90 text-white rounded-full shadow-lg shadow-primary/20 transition-all hover:scale-105 shrink-0"
                                >
                                    <Send size={20} />
                                </button>
                            ) : (
                                <button
                                    onClick={isRecording ? stopRecording : startRecording}
                                    className={`p-3 rounded-full transition-all hover:scale-105 shrink-0 shadow-lg ${isRecording ? 'bg-red-500 text-white shadow-red-500/20' : 'bg-slate-700 text-white hover:bg-slate-600'
                                        }`}
                                >
                                    {isRecording ? <StopCircle size={20} className="animate-pulse" /> : <Mic size={20} />}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
