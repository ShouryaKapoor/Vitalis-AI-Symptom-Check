import React, { useState, Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, Float, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

// ------------------------------------------------------------------
// CONFIGURATION
// ------------------------------------------------------------------

const MODELS = {
    male: "/casual_lowpoly_male_rig_t-pose.glb",
    female: "/female_character_with_casual_clothing.glb"
};

// Hit Box Configurations for different Poses
// Coordinates: [x, y, z] | Args: [width, height, depth]
const HIT_BOXES = {
    male: [
        { name: "Head / Brain", position: [0, 1.7, 0], args: [0.35, 0.45, 0.4] },
        { name: "Chest / Heart", position: [0, 1.3, 0], args: [0.5, 0.45, 0.35] },
        { name: "Abdomen / Stomach", position: [0, 0.85, 0], args: [0.45, 0.5, 0.35] },
        // T-Pose Arms
        { name: "Left Arm", position: [-0.7, 1.35, 0], args: [0.8, 0.25, 0.25] },
        { name: "Right Arm", position: [0.7, 1.35, 0], args: [0.8, 0.25, 0.25] },
        { name: "Groin / Pelvis", position: [0, 0.5, 0], args: [0.5, 0.3, 0.3] },
        { name: "Legs", position: [0, -0.4, 0], args: [0.6, 1.4, 0.4] },
    ],
    female: [
        { name: "Head / Brain", position: [0, 1.65, 0], args: [0.3, 0.4, 0.35] },
        { name: "Chest / Heart", position: [0, 1.25, 0], args: [0.4, 0.4, 0.3] },
        { name: "Abdomen / Stomach", position: [0, 0.85, 0], args: [0.4, 0.45, 0.3] },
        // A-Pose / Casual Arms
        { name: "Left Arm", position: [-0.4, 1.0, 0], args: [0.25, 0.8, 0.25] },
        { name: "Right Arm", position: [0.4, 1.0, 0], args: [0.25, 0.8, 0.25] },
        { name: "Groin / Pelvis", position: [0, 0.5, 0], args: [0.45, 0.3, 0.3] },
        { name: "Legs", position: [0, -0.4, 0], args: [0.5, 1.4, 0.35] },
    ]
};

// ------------------------------------------------------------------
// COMPONENTS
// ------------------------------------------------------------------

function HitBox({ position, args, name, onSelect }) {
    const [hovered, setHovered] = useState(false);

    return (
        <mesh
            position={position}
            onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
            onPointerOut={() => setHovered(false)}
            onClick={(e) => { e.stopPropagation(); onSelect(name); }}
        >
            <boxGeometry args={args} />
            <meshStandardMaterial
                color={hovered ? "#38bdf8" : "#ffffff"}
                transparent
                opacity={hovered ? 0.3 : 0.0} // Invisible unless hovered
                emissive={hovered ? "#38bdf8" : "#000000"}
                depthWrite={false} // Prevents z-fighting with model
            />
        </mesh>
    );
}

function VisualModel({ gender }) {
    const { scene } = useGLTF(MODELS[gender]);

    // Apply visual style once
    useEffect(() => {
        scene.traverse((child) => {
            if (child.isMesh) {
                child.material = new THREE.MeshStandardMaterial({
                    color: "#0f172a",
                    emissive: "#0ea5e9",
                    emissiveIntensity: 0.4,
                    roughness: 0.4,
                    metalness: 0.8,
                    wireframe: true // Tech/Scanner look
                });
                child.castShadow = true;
            }
        });
    }, [gender, scene]);

    return (
        <primitive
            object={scene}
            scale={gender === 'male' ? 1.0 : 1.0}
            position={[0, -1.0, 0]} // Center model
            dispose={null} // Keep in memory for fast toggling
        />
    );
}

export default function SymptomMapper({ onSelectPart }) {
    const [gender, setGender] = useState('male');

    return (
        <div className="w-full h-[500px] bg-slate-900/90 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 relative overflow-hidden shadow-2xl">

            {/* Header Controls */}
            <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start z-10 pointer-events-none">
                <div>
                    <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                        <div className="relative">
                            <span className="w-3 h-3 rounded-full bg-sky-500 block animate-ping absolute opacity-75"></span>
                            <span className="w-3 h-3 rounded-full bg-sky-500 block relative"></span>
                        </div>
                        Targeted Scan
                    </h3>
                    <p className="text-sm text-slate-400 mt-1">Select zone to analyze</p>
                </div>

                <div className="flex bg-slate-800/80 rounded-full p-1 border border-white/10 pointer-events-auto">
                    {['male', 'female'].map((g) => (
                        <button
                            key={g}
                            onClick={() => setGender(g)}
                            className={`px-5 py-2 rounded-full text-sm font-bold transition-all capitalize ${gender === g
                                    ? (g === 'male' ? 'bg-sky-500 text-white shadow-lg' : 'bg-pink-500 text-white shadow-lg')
                                    : 'text-slate-400 hover:text-white'
                                }`}
                        >
                            {g}
                        </button>
                    ))}
                </div>
            </div>

            <Canvas shadows gl={{ antialias: true, alpha: true }}>
                <PerspectiveCamera makeDefault position={[0, 1, 4]} fov={40} />
                <ambientLight intensity={0.5} />
                <spotLight position={[5, 5, 5]} angle={0.5} penumbra={1} intensity={2} color={gender === 'male' ? "#38bdf8" : "#f472b6"} castShadow />
                <spotLight position={[-5, 5, 5]} angle={0.5} penumbra={1} intensity={2} color="#ffffff" />

                <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.1}>
                    <group position={[0, -0.8, 0]}> {/* Container for centering */}

                        {/* 1. The Visual Model (Non-Interactive) */}
                        <VisualModel gender={gender} />

                        {/* 2. The Interactive Hit Box Layer */}
                        {HIT_BOXES[gender].map((box, idx) => (
                            <HitBox
                                key={`${gender}-${idx}`}
                                {...box}
                                onSelect={onSelectPart}
                            />
                        ))}

                    </group>
                </Float>

                <ContactShadows position={[0, -2, 0]} opacity={0.6} scale={10} blur={2.5} far={4} color={gender === 'male' ? "#0ea5e9" : "#ec4899"} />
                <Environment preset="city" />
                <OrbitControls enablePan={false} minPolarAngle={0.5} maxPolarAngle={2.5} />
            </Canvas>
        </div>
    );
}

// Preload to prevent T-pose jumps
useGLTF.preload(MODELS.male);
useGLTF.preload(MODELS.female);
