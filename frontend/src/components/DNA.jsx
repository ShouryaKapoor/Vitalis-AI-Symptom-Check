import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function DNA({ scrollY }) {
    const group = useRef();

    // Procedurally generate DNA strands
    const points = useMemo(() => {
        const p = [];
        const count = 40; // Number of base pairs
        const height = 15;
        const radius = 1.5;

        for (let i = 0; i < count; i++) {
            const t = i / count;
            const angle = t * Math.PI * 6; // 3 twists
            const y = (t - 0.5) * height;

            const x1 = Math.cos(angle) * radius;
            const z1 = Math.sin(angle) * radius;
            const x2 = Math.cos(angle + Math.PI) * radius;
            const z2 = Math.sin(angle + Math.PI) * radius;

            // Color gradient
            const color1 = new THREE.Color().setHSL(t * 0.5 + 0.5, 0.8, 0.5);
            const color2 = new THREE.Color().setHSL(t * 0.5, 0.8, 0.5);

            p.push({
                pos1: [x1, y, z1],
                pos2: [x2, y, z2],
                color1,
                color2
            });
        }
        return p;
    }, []);

    useFrame((state) => {
        const time = state.clock.getElapsedTime();
        if (group.current) {
            // Ambient Rotation
            group.current.rotation.y = time * 0.2;

            // Scroll Interaction (passed from parent)
            // If scrollY is normalized 0-1
            const scrollRot = scrollY * Math.PI * 2;
            group.current.rotation.z = Math.sin(time * 0.1) * 0.1 + scrollRot * 0.5;
            group.current.position.y = scrollRot * 2;
        }
    });

    return (
        <group ref={group}>
            {points.map((pt, i) => (
                <group key={i}>
                    {/* Strand 1 Node */}
                    <mesh position={pt.pos1}>
                        <sphereGeometry args={[0.2, 16, 16]} />
                        <meshStandardMaterial color={pt.color1} emissive={pt.color1} emissiveIntensity={0.5} roughness={0.2} />
                    </mesh>

                    {/* Strand 2 Node */}
                    <mesh position={pt.pos2}>
                        <sphereGeometry args={[0.2, 16, 16]} />
                        <meshStandardMaterial color={pt.color2} emissive={pt.color2} emissiveIntensity={0.5} roughness={0.2} />
                    </mesh>

                    {/* Connection Bond */}
                    <line>
                        <bufferGeometry>
                            <bufferAttribute
                                attach="attributes-position"
                                count={2}
                                array={new Float32Array([...pt.pos1, ...pt.pos2])}
                                itemSize={3}
                            />
                        </bufferGeometry>
                        <lineBasicMaterial color="white" transparent opacity={0.2} />
                    </line>
                </group>
            ))}
        </group>
    );
}
