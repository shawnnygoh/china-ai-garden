import { useMemo, useState, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, Sparkles, Sky } from '@react-three/drei';
import { RigidBody as RapierRigidBody } from '@react-three/rapier';
import { useAppStore } from '@/lib/store';
import * as THREE from 'three';
import { SimpleGlowOutline, FloatingExclamation } from '../SharedComponents';
import { Floor } from '../Layout';
import TextureManager from '@/lib/TextureManager';

function BarrenGround({ position, args }: { position: [number, number, number], args: [number, number, number] }) {

    const dirtTexture = useMemo(() => {
        return TextureManager.loadTexture('/textures/dirt_color.jpg', {
            wrapS: THREE.RepeatWrapping,
            wrapT: THREE.RepeatWrapping,
            repeat: [8, 8]
        });
    }, []);

    const saltCrystals = useMemo(() => {
        return Array.from({ length: 80 }).map(() => ({
            position: [
                position[0] + (Math.random() - 0.5) * args[0] * 0.8,
                position[1] + args[1]/2 + 0.05,
                position[2] + (Math.random() - 0.5) * args[2] * 0.8
            ] as [number, number, number],
            rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI] as [number, number, number],
            scale: Math.random() * 0.3 + 0.1
        }));
    }, []);

    const crackPatches = useMemo(() => {
        return Array.from({ length: 25 }).map(() => ({
            position: [
                position[0] + (Math.random() - 0.5) * args[0] * 0.9,
                position[1] + args[1]/2 + 0.01,
                position[2] + (Math.random() - 0.5) * args[2] * 0.9
            ] as [number, number, number],
            rotation: Math.random() * Math.PI * 2,
            scale: Math.random() * 3 + 1
        }));
    }, []);

    const vegetationStumps = useMemo(() => {
        return Array.from({ length: 15 }).map(() => ({
            position: [
                position[0] + (Math.random() - 0.5) * args[0] * 0.7,
                position[1] + args[1]/2 + Math.random() * 0.3,
                position[2] + (Math.random() - 0.5) * args[2] * 0.7
            ] as [number, number, number],
            rotation: [Math.random() * 0.2, Math.random() * Math.PI * 2, Math.random() * 0.2] as [number, number, number],
            height: Math.random() * 0.4 + 0.2
        }));
    }, []);

    return (
        <group>
            {/* Barren ground */}
            <Floor 
                position={[0, 0.5, 0]} 
                size={[100, 1, 100]}
                color="#8B4513"
                customMaterial={
                    <meshStandardMaterial 
                    map={dirtTexture}
                    roughness={0.95}
                    metalness={0.05}
                    />
                }
            />

            {/* Salt crystals */}
            {saltCrystals.map((crystal, i) => (
                <mesh 
                    key={`salt-${i}`}
                    position={crystal.position}
                    rotation={crystal.rotation}
                    scale={crystal.scale}
                >
                    <octahedronGeometry args={[1, 0]} />
                    <meshStandardMaterial 
                        color="#F5F5DC" 
                        roughness={0.1} 
                        metalness={0.3}
                        transparent
                        opacity={0.8}
                    />
                </mesh>
            ))}

            {/* Crack patches */}
            {crackPatches.map((crack, i) => (
                <mesh 
                    key={`crack-${i}`}
                    position={crack.position}
                    rotation={[0, crack.rotation, 0]}
                >
                    <planeGeometry args={[crack.scale, 0.1]} />
                    <meshStandardMaterial 
                        color="#654321" 
                        roughness={1}
                    />
                </mesh>
            ))}

            {/* Vegetation stumps */}
            {vegetationStumps.map((stump, i) => (
                <mesh 
                    key={`stump-${i}`}
                    position={stump.position}
                    rotation={stump.rotation}
                >
                    <cylinderGeometry args={[0.05, 0.08, stump.height, 6]} />
                    <meshStandardMaterial 
                        color="#2F1B14" 
                        roughness={0.9}
                    />
                </mesh>
            ))}
        </group>
    );
}

function GrassFloor({ position, args }: { position: [number, number, number], args: [number, number, number] }) {

    const grassTexture = useMemo(() => {
        return TextureManager.loadTexture('/textures/grass_color.jpg', {
            wrapS: THREE.RepeatWrapping,
            wrapT: THREE.RepeatWrapping,
            repeat: [8, 8]
        });
    }, []);

    const grassBlades = useMemo(() => {
        return Array.from({ length: 300 }).map(() => ({
            position: [
                position[0] + (Math.random() - 0.5) * args[0] * 0.9,
                position[1] + args[1]/2 + 0.05 + Math.random() * 0.1,
                position[2] + (Math.random() - 0.5) * args[2] * 0.9
            ] as [number, number, number],
            rotation: [Math.random() * 0.3, Math.random() * Math.PI * 2, Math.random() * 0.3] as [number, number, number],
            height: Math.random() * 0.2 + 0.1
        }));
    }, []);
    
    return (
        <group>
            <Floor 
                position={[0, 0.5, 0]} 
                size={[100, 1, 100]}
                color="#2d5a2d"
                customMaterial={
                    <meshStandardMaterial 
                    map={grassTexture}
                    roughness={0.9}
                    metalness={0.05}
                    />
                }
            />
            
            {/* Individual grass blades */}
            {grassBlades.map((blade, i) => (
                <mesh 
                    key={i}
                    position={blade.position}
                    rotation={blade.rotation}
                >
                    <boxGeometry args={[0.02, blade.height, 0.01]} />
                    <meshStandardMaterial color="#2d5a2d" />
                </mesh>
            ))}
        </group>
    );
}

function DynamicSky({ isGardenActive }: { isGardenActive: boolean }) {
    if (!isGardenActive) return null;

    return (
        <group>
            {/* Sky hemisphere */}
            <Sky 
                distance={450000}
                sunPosition={[100, 20, 100]}
                inclination={0}
                azimuth={0.25}
            />
            
            {/* Sun rays effect */}
            <Sparkles 
                count={50} 
                scale={200} 
                size={15} 
                speed={0.1} 
                color="#FFF8DC"
                opacity={0.6}
            />
        </group>
    );
}

function InstancedFlowers({ isGardenActive }: { isGardenActive: boolean }) {
    const count = 400;
    const flowerInstanceRef = useRef<THREE.InstancedMesh>(null!);
    const stemInstanceRef = useRef<THREE.InstancedMesh>(null!);
    const petalInstanceRef = useRef<THREE.InstancedMesh>(null!);
    
    const [grown, setGrown] = useState(false);

    const FLOWER_CONFIG = {
        // Petal configuration
        NUM_PETALS: 6,                    // Number of petals per flower
        PETAL_RADIUS: 0.25,               // Distance of petals from center
        PETAL_SIZE_WIDTH: 0.12,           // Petal width
        PETAL_SIZE_HEIGHT: 0.04,          // Petal thickness (flattening)
        PETAL_SIZE_DEPTH: 0.2,            // Petal length
        
        // Flower center
        CENTER_SIZE: 0.08,                // Flower center sphere size
        CENTER_COLOR: '#FFA500',          // Center color (orange/yellow)
        
        // Stem configuration  
        STEM_BASE_RADIUS: 0.025,          // Stem thickness at base
        STEM_TOP_RADIUS: 0.02,            // Stem thickness at top
        BASE_STEM_HEIGHT: 0.55,           // Base stem height before scaling
        
        // Scaling and variation
        MIN_SCALE: 0.5,                   // Minimum flower scale
        MAX_SCALE: 0.9,                   // Maximum flower scale
        
        // Animation
        BOB_AMPLITUDE: 0.025,             // How much flowers bob up and down
        BOB_SPEED: 1.2,                   // Speed of bobbing animation
    };

    const treeAreas = useMemo(() => {
        const areas = [];
        
        areas.push({
            x: 0,
            z: 0,
            radius: 8
        });
        
        for (let i = 0; i < 18; i++) {
            const angle = (i / 18) * Math.PI * 2;
            const radius = 25 + Math.random() * 15;
            areas.push({
                x: Math.cos(angle) * radius,
                z: Math.sin(angle) * radius,
                radius: 4
            });
        }
        
        return areas;
    }, []);

    const isValidFlowerPosition = (x: number, z: number) => {
        for (const tree of treeAreas) {
            const distance = Math.sqrt((x - tree.x) ** 2 + (z - tree.z) ** 2);
            if (distance < tree.radius) {
                return false;
            }
        }
        return true;
    };

    const flowerData = useMemo(() => {
        const flowers = [];
        let attempts = 0;
        const maxAttempts = count * 3;
        
        while (flowers.length < count && attempts < maxAttempts) {
            const x = (Math.random() - 0.5) * 60;
            const z = (Math.random() - 0.5) * 60;
            
            if (isValidFlowerPosition(x, z)) {
                const scale = FLOWER_CONFIG.MIN_SCALE + Math.random() * (FLOWER_CONFIG.MAX_SCALE - FLOWER_CONFIG.MIN_SCALE);
                flowers.push({
                    position: [x, 1, z] as [number, number, number],
                    scale,
                    color: new THREE.Color().setHSL(Math.random(), 0.7 + Math.random() * 0.2, 0.5 + Math.random() * 0.2),
                    rotation: Math.random() * Math.PI * 2,
                    stemHeight: FLOWER_CONFIG.BASE_STEM_HEIGHT * scale,
                });
            }
            attempts++;
        }
        
        console.log(`Generated ${flowers.length} flowers in ${attempts} attempts`);
        return flowers;
    }, []);

    useEffect(() => {
        if (isGardenActive) {
            const timer = setTimeout(() => setGrown(true), 500);
            return () => clearTimeout(timer);
        } else {
            setGrown(false);
        }
    }, [isGardenActive]);

    useEffect(() => {
        if (!grown || !isGardenActive) return;

        // Set proper bounding spheres for all instanced meshes to prevent culling issues
        const setBoundingSphere = (mesh: THREE.InstancedMesh, radius: number) => {
            if (mesh) {
                // Create a large bounding sphere that encompasses all instances
                mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), radius);
                mesh.frustumCulled = false;
            }
        };

        setBoundingSphere(flowerInstanceRef.current, 50);
        setBoundingSphere(stemInstanceRef.current, 50);
        setBoundingSphere(petalInstanceRef.current, 50);

    }, [grown, isGardenActive]);

    useFrame((state) => {
        if (!grown || !isGardenActive) return;

        const matrix = new THREE.Matrix4();
        const color = new THREE.Color();

        const centerMaterial = flowerInstanceRef.current?.material as THREE.MeshStandardMaterial;
        if (centerMaterial && !centerMaterial.userData.initialized) {
            centerMaterial.userData.initialized = true;
            centerMaterial.roughness = 0.4;
        }

        if (flowerInstanceRef.current) {
            flowerData.forEach((flower, i) => {
                const bobbing = Math.sin(state.clock.elapsedTime * FLOWER_CONFIG.BOB_SPEED + i * 0.1) * FLOWER_CONFIG.BOB_AMPLITUDE;
                const flowerHeight = flower.position[1] + flower.stemHeight + bobbing;
                
                matrix.identity();
                matrix.setPosition(flower.position[0], flowerHeight, flower.position[2]);
                matrix.scale(new THREE.Vector3(flower.scale, flower.scale, flower.scale));
                flowerInstanceRef.current!.setMatrixAt(i, matrix);
                
                color.set(FLOWER_CONFIG.CENTER_COLOR);
                flowerInstanceRef.current!.setColorAt(i, color);
            });
            flowerInstanceRef.current.instanceMatrix.needsUpdate = true;
            if (flowerInstanceRef.current.instanceColor) {
                flowerInstanceRef.current.instanceColor.needsUpdate = true;
            }
        }

        if (stemInstanceRef.current) {
            flowerData.forEach((flower, i) => {
                matrix.identity();
                matrix.setPosition(flower.position[0], flower.position[1] + flower.stemHeight * 0.5, flower.position[2]);
                matrix.scale(new THREE.Vector3(flower.scale, flower.scale, flower.scale));
                stemInstanceRef.current!.setMatrixAt(i, matrix);
            });
            stemInstanceRef.current.instanceMatrix.needsUpdate = true;
        }

        if (petalInstanceRef.current) {
            flowerData.forEach((flower, flowerIndex) => {
                for (let petalIndex = 0; petalIndex < FLOWER_CONFIG.NUM_PETALS; petalIndex++) {
                    const instanceIndex = flowerIndex * FLOWER_CONFIG.NUM_PETALS + petalIndex;
                    const angle = (petalIndex / FLOWER_CONFIG.NUM_PETALS) * Math.PI * 2 + flower.rotation;
                    const radius = FLOWER_CONFIG.PETAL_RADIUS * flower.scale;
                    const bobbing = Math.sin(state.clock.elapsedTime * FLOWER_CONFIG.BOB_SPEED + flowerIndex * 0.1) * FLOWER_CONFIG.BOB_AMPLITUDE;
                    const flowerHeight = flower.position[1] + flower.stemHeight + bobbing;
                    
                    const petalX = flower.position[0] + Math.sin(angle) * radius;
                    const petalZ = flower.position[2] + Math.cos(angle) * radius;
                    
                    matrix.identity();
                    matrix.setPosition(petalX, flowerHeight, petalZ);
                    
                    matrix.multiply(new THREE.Matrix4().makeRotationY(angle));
                    matrix.multiply(new THREE.Matrix4().makeRotationZ(Math.PI));
                    
                    matrix.scale(new THREE.Vector3(
                        FLOWER_CONFIG.PETAL_SIZE_WIDTH * flower.scale,
                        FLOWER_CONFIG.PETAL_SIZE_HEIGHT * flower.scale,
                        FLOWER_CONFIG.PETAL_SIZE_DEPTH * flower.scale
                    ));
                    
                    petalInstanceRef.current!.setMatrixAt(instanceIndex, matrix);
                    petalInstanceRef.current!.setColorAt(instanceIndex, flower.color);
                }
            });
            petalInstanceRef.current.instanceMatrix.needsUpdate = true;
            if (petalInstanceRef.current.instanceColor) {
                petalInstanceRef.current.instanceColor.needsUpdate = true;
            }
        }
    });

    if (!grown || !isGardenActive) return null;

    return (
        <group>
            {/* Flower centers */}
            <instancedMesh ref={flowerInstanceRef} args={[undefined, undefined, count]}>
                <sphereGeometry args={[FLOWER_CONFIG.CENTER_SIZE, 8, 6]} />
                <meshStandardMaterial roughness={0.4} />
            </instancedMesh>
            
            {/* Stems */}
            <instancedMesh ref={stemInstanceRef} args={[undefined, undefined, count]}>
                <cylinderGeometry args={[
                    FLOWER_CONFIG.STEM_TOP_RADIUS, 
                    FLOWER_CONFIG.STEM_BASE_RADIUS, 
                    FLOWER_CONFIG.BASE_STEM_HEIGHT, 
                    6
                ]} />
                <meshStandardMaterial color="#38761d" roughness={0.8} />
            </instancedMesh>
            
            {/* Petals */}
            <instancedMesh ref={petalInstanceRef} args={[undefined, undefined, count * FLOWER_CONFIG.NUM_PETALS]}>
                <sphereGeometry args={[1, 8, 6]} />
                <meshStandardMaterial roughness={0.3} />
            </instancedMesh>
        </group>
    );
}

function EnhancedTree({ position, scale = 1, isInteractive = false }: { 
    position: [number, number, number], 
    scale?: number,
    isInteractive?: boolean 
}) {
    const treeRef = useRef<THREE.Group>(null);
    
    const TREE_CONFIG = {
        // Trunk configuration
        TRUNK_BASE_RADIUS: 1.8,           // Base trunk radius
        TRUNK_TOP_RADIUS: 2.2,            // Top trunk radius  
        TRUNK_HEIGHT: 12,                 // Trunk height
        TRUNK_SEGMENTS: 8,                // Trunk radial segments
        
        // Canopy cloud configuration
        NUM_CANOPIES: 8,                  // Number of icosahedrons in cloud
        CANOPY_CLOUD_RADIUS: 5,           // How wide the cloud spreads
        CANOPY_CLOUD_HEIGHT: 6,           // Height of the cloud
        CANOPY_BASE_HEIGHT: 10,           // Base height where cloud starts
        
        // Canopy sizing
        MIN_CANOPY_SIZE: 3.5,             // Smallest canopy icosahedron
        MAX_CANOPY_SIZE: 5,               // Largest canopy icosahedron
        
        // Root configuration
        NUM_ROOTS: 6,                     // Number of visible roots
        ROOT_LENGTH: 6,                   // How far roots extend
        ROOT_THICKNESS: 0.6,              // Root thickness at base
        
        // Colors - more varied greens
        BASE_COLOR_HUE: 0.32,             // Base green hue
        COLOR_HUE_VARIATION: 0.04,        // Larger hue variation
        COLOR_SATURATION_MIN: 0.5,        // Min saturation
        COLOR_SATURATION_MAX: 0.8,        // Max saturation  
        COLOR_LIGHTNESS_MIN: 0.2,         // Min lightness
        COLOR_LIGHTNESS_MAX: 0.3,         // Max lightness
        
        // Animation
        SWAY_AMPLITUDE: 0.01,             // Tree sway amount
        SWAY_SPEED: 0.6,                  // Sway speed
    };
    
    useFrame((state) => {
        if (treeRef.current) {
            treeRef.current.rotation.z = Math.sin(state.clock.elapsedTime * TREE_CONFIG.SWAY_SPEED) * TREE_CONFIG.SWAY_AMPLITUDE * scale;
        }
    });

    // Generate cloud-like canopy configuration
    const canopyConfig = useMemo(() => {
        const configs = [];
        
        for (let i = 0; i < TREE_CONFIG.NUM_CANOPIES; i++) {
            // Generate positions within a cloud-like sphere
            const phi = Math.acos(2 * Math.random() - 1);
            const theta = 2 * Math.PI * Math.random();
            
            const cloudRadius = TREE_CONFIG.CANOPY_CLOUD_RADIUS * Math.pow(Math.random(), 0.3);
            const x = cloudRadius * Math.sin(phi) * Math.cos(theta);
            const z = cloudRadius * Math.sin(phi) * Math.sin(theta);
            const y = TREE_CONFIG.CANOPY_BASE_HEIGHT + (TREE_CONFIG.CANOPY_CLOUD_HEIGHT * Math.cos(phi) * 0.5 + TREE_CONFIG.CANOPY_CLOUD_HEIGHT * 0.5);
            
            configs.push({
                position: [x * scale, y * scale, z * scale] as [number, number, number],
                scale: (TREE_CONFIG.MIN_CANOPY_SIZE + Math.random() * (TREE_CONFIG.MAX_CANOPY_SIZE - TREE_CONFIG.MIN_CANOPY_SIZE)) * scale,
                color: new THREE.Color().setHSL(
                    TREE_CONFIG.BASE_COLOR_HUE + (Math.random() - 0.5) * TREE_CONFIG.COLOR_HUE_VARIATION,
                    TREE_CONFIG.COLOR_SATURATION_MIN + Math.random() * (TREE_CONFIG.COLOR_SATURATION_MAX - TREE_CONFIG.COLOR_SATURATION_MIN),
                    TREE_CONFIG.COLOR_LIGHTNESS_MIN + Math.random() * (TREE_CONFIG.COLOR_LIGHTNESS_MAX - TREE_CONFIG.COLOR_LIGHTNESS_MIN)
                )
            });
        }
        return configs;
    }, []);

    const rootConfig = useMemo(() => {
        if (!isInteractive) return [];
        
        const configs = [];
        for (let i = 0; i < TREE_CONFIG.NUM_ROOTS; i++) {
            const angle = (i / TREE_CONFIG.NUM_ROOTS) * Math.PI * 2;
            const length = TREE_CONFIG.ROOT_LENGTH * scale;
            
            configs.push({
                angle,
                length,
                index: i,
            });
        }
        return configs;
    }, []);

    return (
        <group ref={treeRef} position={position}>
            {/* Trunk with collider */}
            <RapierRigidBody type="fixed" colliders="trimesh">
                <mesh position={[0, TREE_CONFIG.TRUNK_HEIGHT * scale / 2, 0]} castShadow receiveShadow>
                    <cylinderGeometry args={[
                        TREE_CONFIG.TRUNK_BASE_RADIUS * scale, 
                        TREE_CONFIG.TRUNK_TOP_RADIUS * scale, 
                        TREE_CONFIG.TRUNK_HEIGHT * scale, 
                        TREE_CONFIG.TRUNK_SEGMENTS
                    ]} />
                    <meshStandardMaterial 
                        color="#654321" 
                        roughness={0.9}
                    />
                </mesh>
            </RapierRigidBody>

            {/* Interactive roots */}
            {isInteractive && rootConfig.map((root, index) => (
                <InteractiveRoot 
                    key={`root-${index}`}
                    root={root}
                    treeScale={scale}
                    treeConfig={TREE_CONFIG}
                    trunkPosition={position}
                />
            ))}

            {/* Cloud-like canopy with varied icosahedrons */}
            {canopyConfig.map((canopy, index) => (
                <RapierRigidBody key={index} type="fixed" colliders="hull">
                    <mesh 
                        position={canopy.position}
                        scale={canopy.scale}
                        castShadow 
                        receiveShadow
                    >
                        <icosahedronGeometry args={[1, 1]} />
                        <meshStandardMaterial 
                            color={canopy.color}
                            roughness={0.6}
                        />
                    </mesh>
                </RapierRigidBody>
            ))}
        </group>
    );
}

interface CompanyCaseStudy {
    id: string;
    name: string;
    title: string;
    description: string;
    details: string[];
    color: string;
}

type TreeConfig = {
    TRUNK_BASE_RADIUS: number;
    TRUNK_TOP_RADIUS: number;
    TRUNK_HEIGHT: number;
    TRUNK_SEGMENTS: number;
    NUM_CANOPIES: number;
    CANOPY_CLOUD_RADIUS: number;
    CANOPY_CLOUD_HEIGHT: number;
    CANOPY_BASE_HEIGHT: number;
    MIN_CANOPY_SIZE: number;
    MAX_CANOPY_SIZE: number;
    NUM_ROOTS: number;
    ROOT_LENGTH: number;
    ROOT_THICKNESS: number;
    BASE_COLOR_HUE: number;
    COLOR_HUE_VARIATION: number;
    COLOR_SATURATION_MIN: number;
    COLOR_SATURATION_MAX: number;
    COLOR_LIGHTNESS_MIN: number;
    COLOR_LIGHTNESS_MAX: number;
    SWAY_AMPLITUDE: number;
    SWAY_SPEED: number;
};

type RootConfig = {
    angle: number;
    length: number;
    index: number;
};

function InteractiveRoot({ root, treeScale, treeConfig }: {
    root: RootConfig,
    treeScale: number,
    treeConfig: TreeConfig,
    trunkPosition: [number, number, number]
}) {
    const [isHovered, setIsHovered] = useState(false);
    const [isClicked, setIsClicked] = useState(false);
    
    const companies: CompanyCaseStudy[] = [
        { 
            id: 'alibaba',
            name: 'Alibaba', 
            title: 'Qwen: Ecosystem Empowerment',
            description: 'Open-source foundation powering China’s AI startups and enterprises.',
            details: [
                "• Over 90,000 enterprises have adopted Alibaba’s Qwen models within the first year of release, across sectors including consumer electronics, manufacturing, gaming, and retail. \
                \n \n • Other companies like Manycore have built new industry-specific models like SpatialLM and applications using Qwen as a base, highlighting ecosystem synergies. \
                \n \n • Qwen models are now featured on multiple global developer platforms (Ollama, LM Studio, Hugging Face, SGLang, vLLM), accelerating adoption and collaboration internationally. \
                \n \n • Alibaba’s ModelScope hosts over 4,000 open-source models with a 5-million-strong developer base, facilitating easy integration for resource-constrained startups and entrepreneurs."
            ],
            color: '#ff6900' 
        },
        { 
            id: 'tencent',
            name: 'Tencent', 
            title: 'Tencent & DeepSeek: The Yuanbao AI Collaboration',
            description: 'Multi-model chatbot ecosystem driven by joint Tencent–DeepSeek deployment.',
            details: [
                "• Tencent’s Yuanbao chatbot integrates DeepSeek’s top-tier AI model with Tencent’s own Hunyuan model, making it the first major Chinese chatbot to support multiple LLMs. \
                \n \n • WeChat’s vast user ecosystem amplifies DeepSeek’s reach, allowing billions of users access to best-in-class domestic AI. \
                \n \n • The Yuanbao app provides seamless switching between DeepSeek and Tencent models — boosting performance, user experience, and driving domestic AI rivalry."
            ],
            color: '#00b4ff' 
        },
        { 
            id: 'moonshot',
            name: 'MoonShot AI', 
            title: 'Alibaba-backed Moonshot’s Open-Weight AI Breakthrough', 
            description: 'Open-weight trillion-parameter model enabling accessible, cost-efficient AI development.',
            details: [
                "• Kimi K2, developed by Moonshot AI with Alibaba’s backing, is an open-weight trillion-parameter LLM designed for flexibility and efficiency, supporting sophisticated reasoning and programming tasks. \
                \n \n • Released in mid-2025, it has seen rapid adoption by researchers and startups, fuelling ecosystem growth through derivative models and domain-specific adaptations. \
                \n \n • The model emphasizes lower deployment costs, reducing resource use by up to 40% compared to peers, levelling the playing field for AI startups and expanding innovation across sectors."
            ],
            color: '#ff0040' 
        },
        { 
            id: 'bytedance',
            name: 'ByteDance', 
            title: 'Doubao AI: Full-Stack Ecosystem Driving AI-Enhanced Social Platforms',
            description: 'Integrated AI system powering content creation and user engagement across ByteDance platforms.',
            details: [
                "• ByteDance’s Doubao AI chatbot leads China’s conversational AI market by deeply integrating with TikTok, Toutiao, and other platforms to offer personalized and context-aware user interactions. \
                \n \n • ByteDance combines proprietary LLMs, cloud infrastructure (Volcano Engine), and data pipelines to deliver responsive AI services and support a vibrant developer community via ByteDance Seed. \
                \n \n • Continuous refinement through user feedback and reinforcement learning underpins Doubao’s success, reflecting a user-centric approach amid growing domestic competition."
            ],
            color: '#4caf50' 
        },
        { 
            id: 'baidu',
            name: 'Baidu', 
            title: 'Ernie Bot: National AI Champion and Ecosystem Builder',
            description: 'Foundational large language model driving China’s AI applications and cloud integration.',
            details: [
                "•	Baidu’s Ernie Bot, first launched in 2023 and continuously upgraded through versions like Ernie 4.5, supports multimodal AI capabilities combining text, images, video, and audio for enhanced reasoning and content generation. Its open-source release in mid-2025 marks a strategic pivot to foster broad ecosystem collaboration. \
                \n \n •	Over 100,000 enterprises across sectors such as finance, healthcare, and automotive use Ernie Bot through Baidu’s AI Cloud, which saw 42% year-over-year revenue growth in early 2025, driven by subscription AI services like the Qianfan Model-as-a-Service platform."
            ],
            color: '#e91e63' 
        },
        { 
            id: 'zai',
            name: 'Zhipu', 
            title: 'Z.ai’s GLM-4.5: Agentic AI with Hardware Synergy',
            description: 'Advanced agentic AI model optimized for China’s domestic chipsets.',
            details: [
                "• Launched in 2025, Z.ai’s GLM-4.5 supports autonomous, multi-step reasoning and is optimized for domestic hardware such as Huawei Ascend chips, enhancing efficiency and self-reliance. \
                \n \n • Its open-source release enables startups and academia to build targeted solutions in finance, healthcare, and more, showcasing China’s hardware-software co-evolution. \
                \n \n •	Z.ai’s role in aligning AI models with national hardware infrastructure exemplifies progress toward reducing reliance on foreign technology."
            ],
            color: '#ff9800' 
        },
    ];
    
    const company = companies[root.index % companies.length];

    const rootEndX = Math.sin(root.angle) * root.length;
    const rootEndZ = Math.cos(root.angle) * root.length;
    
    const rootCenterX = rootEndX / 2;
    const rootCenterZ = rootEndZ / 2;

    const handleRootClick = () => {
        setIsClicked(!isClicked);
    };

    return (
        <group>
            <RapierRigidBody type="fixed" colliders="hull">
                <mesh 
                    position={[rootCenterX, 0.2, rootCenterZ]}
                    rotation={[-Math.PI/2, 0, root.angle]}
                    onPointerOver={() => setIsHovered(true)}
                    onPointerOut={() => setIsHovered(false)}
                    onClick={handleRootClick}
                    castShadow
                >
                    <cylinderGeometry args={[
                        treeConfig.ROOT_THICKNESS * treeScale,
                        treeConfig.ROOT_THICKNESS * treeScale * 0.3,
                        root.length,
                        8
                    ]} />
                    <meshStandardMaterial 
                        color={isHovered ? company.color : "#654321"}
                        emissive={isHovered ? company.color : "#000000"}
                        emissiveIntensity={isHovered ? 0.3 : 0}
                        roughness={0.95}
                    />
                </mesh>
            </RapierRigidBody>

            {isHovered && (
                <Text 
                    position={[rootEndX, 1.5, rootEndZ]}
                    fontSize={0.3}
                    color={company.color}
                    textAlign="center"
                >
                    {company.name}
                </Text>
            )}

            {isClicked && (
                <CompanyInfoPopup 
                    company={company}
                    position={[rootEndX, 3, rootEndZ]}
                    onClose={() => setIsClicked(false)}
                />
            )}
        </group>
    );
}

function CompanyInfoPopup({ 
    company, 
    position, 
    onClose 
}: {
    company: CompanyCaseStudy;
    position: [number, number, number];
    onClose: () => void;
}) {
    const { camera } = useThree();
    const popupRef = useRef<THREE.Group>(null);
    
    useFrame(() => {
        if (popupRef.current) {
            popupRef.current.lookAt(camera.position);
        }
    });

    return (
        <group ref={popupRef} position={position}>
            {/* Background panel */}
            <mesh>
                <planeGeometry args={[8, 5]} />
                <meshStandardMaterial 
                    color="#000033"
                    transparent
                    opacity={0.9}
                    emissive="#001166"
                    emissiveIntensity={0.3}
                />
            </mesh>
            
            {/* Company name */}
            <Text 
                position={[0, 1.8, 0.01]} 
                fontSize={0.3} 
                color={company.color}
                textAlign="center"
                maxWidth={7}
            >
                {company.name}
            </Text>
            
            {/* Title */}
            <Text 
                position={[0, 1.3, 0.01]} 
                fontSize={0.2} 
                color="#ffffff" 
                textAlign="center"
                maxWidth={7}
            >
                {company.title}
            </Text>
            
            {/* Description */}
            <Text 
                position={[0, 0.8, 0.01]} 
                fontSize={0.15} 
                color="#cccccc" 
                textAlign="center"
                maxWidth={7}
                lineHeight={1.3}
            >
                {company.description}
            </Text>
            
            {/* Detail slide */}
            <Text 
                position={[0, -0.4, 0.01]} 
                fontSize={0.12} 
                color="#ffffff" 
                textAlign="justify"
                maxWidth={5}
                lineHeight={1.2}
            >
                {company.details}
            </Text>
            
            {/* Close button */}
            <mesh position={[3.5, 2, 0.01]} onClick={onClose}>
                <planeGeometry args={[0.4, 0.4]} />
                <meshStandardMaterial color="#ff4444" emissive="#ff4444" emissiveIntensity={0.5} />
            </mesh>
            <Text position={[3.5, 2, 0.02]} fontSize={0.2} color="#ffffff" textAlign="center">×</Text>
        </group>
    );
}

function CentralTree({ isGardenActive }: { isGardenActive: boolean }) {
    const surroundingTrees = useMemo(() => {
        return Array.from({ length: 18 }).map((_, i) => {
            const angle = (i / 18) * Math.PI * 2;
            const radius = 25 + Math.random() * 15;
            return {
                key: i,
                position: [
                    Math.cos(angle) * radius,
                    0,
                    Math.sin(angle) * radius
                ] as [number, number, number],
                scale: 0.6 + Math.random() * 0.5
            };
        });
    }, []);

    if (!isGardenActive) return null;

    return (
        <group>
            <EnhancedTree position={[0, 1, 0]} scale={2.0} isInteractive={true} />

            {surroundingTrees.map((tree) => (
                <EnhancedTree 
                    key={tree.key}
                    position={tree.position}
                    scale={tree.scale}
                    isInteractive={false}
                />
            ))}

            <Text position={[0, 28, 0]} fontSize={0.6} color="#ffffff" textAlign="center">
                AI Ecosystem Network
                {'\n'}Hover over roots to see companies, click for details
            </Text>
        </group>
    );
}

function PlantingArea({ position }: { position: [number, number, number] }) {
    const { hasEcosystemCore, setHasEcosystemCore, isGardenBloomed, setGardenBloomed } = useAppStore();
    const [isHovered, setIsHovered] = useState(false);

    const handlePlant = () => {
        if (hasEcosystemCore) {
            setHasEcosystemCore(false);
            setGardenBloomed(true);
        }
    };

    if (isGardenBloomed) return null;

    return (
        <group position={position}>
            <FloatingExclamation 
                position={[0, 3, 0]} 
                isVisible={hasEcosystemCore} 
            />

            <mesh 
                position={[0, 0.1, 0]}
                onClick={hasEcosystemCore ? handlePlant : undefined}
                onPointerOver={() => setIsHovered(true)}
                onPointerOut={() => setIsHovered(false)}
            >
                <cylinderGeometry args={[0.8, 0.8, 0.2, 16]} />
                <meshStandardMaterial 
                    color={hasEcosystemCore && isHovered ? "#4488ff" : "#654321"}
                    emissive={hasEcosystemCore && isHovered ? "#2244aa" : "#000000"}
                    emissiveIntensity={hasEcosystemCore && isHovered ? 0.5 : 0}
                />
            </mesh>

            <SimpleGlowOutline
                position={[0, 0.1, 0]}
                scale={[1.05, 1.05, 1.05]}
                geometry={<cylinderGeometry args={[0.8, 0.8, 0.2, 16]} />}
                isVisible={isHovered}
                color="#4488ff"
            />

            <Text position={[0, 2, 0]} fontSize={0.4} color="#ffffff" textAlign="center">
                {hasEcosystemCore ? 
                    "Click to plant the\nEcosystem Core" : 
                    "Retrieve the Ecosystem Core\nfrom the Incubator Garage"
                }
            </Text>
        </group>
    );
}

export default function Exhibit5() {
    const { isGardenBloomed } = useAppStore();

    useEffect(() => {
        return () => {
            // Cleanup textures when exhibit unmounts
            if (typeof TextureManager !== 'undefined' && TextureManager.disposeAll) {
                TextureManager.disposeAll();
            }
        };
    }, []);

    return (
        <group>
            {/* Dynamic Sky appears when garden blooms */}
            <DynamicSky isGardenActive={isGardenBloomed} />

            {isGardenBloomed ? (
                <>                    
                    <fog attach="fog" args={['#87CEEB', 150, 500]} />
                    <ambientLight intensity={0.6} color="#ffffff" />
                    <directionalLight 
                        position={[100, 100, 50]} 
                        intensity={2} 
                        color="#FFF8DC"
                        castShadow 
                        shadow-mapSize={[2048, 2048]} 
                        shadow-camera-far={200}
                        shadow-camera-left={-50}
                        shadow-camera-right={50}
                        shadow-camera-top={50}
                        shadow-camera-bottom={-50}
                    />
                </>
            ) : (
                <>
                    <fog attach="fog" args={['#404040', 30, 150]} />
                    <ambientLight intensity={0.3} color="#666666" />
                    <directionalLight position={[50, 50, 25]} intensity={0.5} castShadow />
                </>
            )}

            <Text position={[0, 8, 20]} fontSize={2.5} color={isGardenBloomed ? "#2d4a2d" : "#cccccc"}>
                A Hundred Flowers Bloom
            </Text>
            <Text position={[0, 6, 20]} maxWidth={25} textAlign="center" fontSize={0.5} color={isGardenBloomed ? "#2d4a2d" : "#888888"}>
                {isGardenBloomed ? 
                    "From crisis came adaptation. A vibrant, competitive, and increasingly self-sufficient AI ecosystem emerged, a testament to resilience and strategic reinvention." :
                    "A barren landscape awaits transformation. The ecosystem core holds the power to nurture growth from the lessons of adaptation."
                }
            </Text>

            {isGardenBloomed ? (
                <GrassFloor position={[0, 0.5, 0]} args={[100, 1, 100]} />
            ) : (
                <BarrenGround position={[0, 0.5, 0]} args={[100, 1, 100]} />
            )}

            <PlantingArea position={[0, 1, 0]} />
            <CentralTree isGardenActive={isGardenBloomed} />
            <InstancedFlowers isGardenActive={isGardenBloomed} />
            
            {isGardenBloomed && <Sparkles count={200} scale={30} size={8} speed={0.3} color="#fff" />}
        </group>
    );
}