// ========================================================
// Voxel3d — img2threejs Procedural 3D Engine & Customizer
// Pure Code-Only Three.js Procedural Models (No external GLTF)
// ========================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Material Palettes
export const MATERIAL_THEMES = {
    sandstone: {
        name: 'PLA Sable Naturel',
        color: 0xdfd7ca,
        roughness: 0.82,
        metalness: 0.05,
        clearcoat: 0.0,
        emissive: 0x000000
    },
    cyan: {
        name: 'Cyan Cyber Neo',
        color: 0x06b6d4,
        roughness: 0.25,
        metalness: 0.55,
        clearcoat: 0.4,
        emissive: 0x023440
    },
    gold: {
        name: 'Or Royal Brossé',
        color: 0xf59e0b,
        roughness: 0.3,
        metalness: 0.88,
        clearcoat: 0.3,
        emissive: 0x241400
    },
    obsidian: {
        name: 'Obsidienne Furtive',
        color: 0x18181b,
        roughness: 0.2,
        metalness: 0.7,
        clearcoat: 0.8,
        emissive: 0x09090b
    }
};

/**
 * Procedural Voxel Hero Monolith (img2threejs inspiration)
 */
export function initHeroViewer(containerSelector = '#hero-3d-container') {
    const container = document.querySelector(containerSelector);
    if (!container) return null;

    // Canvas & sizing
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(4.5, 3.8, 5.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.2;
    controls.maxDistance = 12;
    controls.minDistance = 3.2;
    controls.maxPolarAngle = Math.PI / 2 + 0.05; // Stay above ground plane

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 3.2);
    keyLight.position.set(6, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x06b6d4, 2.8);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    const bottomBounce = new THREE.PointLight(0xf59e0b, 1.2, 8);
    bottomBounce.position.set(0, -1, 0);
    scene.add(bottomBounce);

    // Pedestal Platform
    const pedestalGeo = new THREE.CylinderGeometry(2.4, 2.6, 0.18, 48);
    const pedestalMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.6,
        metalness: 0.2
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.9;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    // Glowing Accent Ring
    const ringGeo = new THREE.TorusGeometry(2.45, 0.02, 16, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.81;
    scene.add(ring);

    // ========================================================
    // Procedural Voxel Monolith Assembly
    // 3D Voxelized typography / relief stepped structure
    // ========================================================
    const voxelGroup = new THREE.Group();
    scene.add(voxelGroup);

    let currentTheme = 'cyan';
    const activeMat = new THREE.MeshPhysicalMaterial({
        ...MATERIAL_THEMES[currentTheme],
        roughness: MATERIAL_THEMES[currentTheme].roughness,
        metalness: MATERIAL_THEMES[currentTheme].metalness
    });

    const boxGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);

    // Build procedural 3D sculpture pattern (Heart / Spiral / Topographic crest)
    const voxels = [];
    const gridSize = 9;
    const half = (gridSize - 1) / 2;

    for (let x = 0; x < gridSize; x++) {
        for (let z = 0; z < gridSize; z++) {
            const dx = (x - half) * 0.28;
            const dz = (z - half) * 0.28;
            const dist = Math.sqrt(dx * dx + dz * dz);

            // Procedural stepped height function
            const wave = Math.sin(x * 0.7) * Math.cos(z * 0.7) * 0.8;
            const dome = Math.max(0, 1.2 - dist * 0.9);
            const targetHeight = Math.floor((dome + wave * 0.5 + 0.3) / 0.24);

            for (let y = 0; y <= targetHeight; y++) {
                const mesh = new THREE.Mesh(boxGeo, activeMat);
                mesh.castShadow = true;
                mesh.receiveShadow = true;

                const basePos = new THREE.Vector3(dx, y * 0.26 - 0.7, dz);
                mesh.position.copy(basePos);

                // Normal direction for explosion
                const explodeDir = basePos.clone().normalize().multiplyScalar(1.2 + Math.random() * 0.8);
                explodeDir.y += (Math.random() - 0.2) * 0.8;

                voxels.push({
                    mesh,
                    basePos,
                    explodePos: basePos.clone().add(explodeDir),
                    currentExplode: 0
                });
                voxelGroup.add(mesh);
            }
        }
    }

    // Floating Dust Particles
    const particleCount = 70;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
        particlePositions[i] = (Math.random() - 0.5) * 8;
        particlePositions[i + 1] = Math.random() * 4 - 0.5;
        particlePositions[i + 2] = (Math.random() - 0.5) * 8;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: 0.04,
        transparent: true,
        opacity: 0.6
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Animation state
    let isExploded = false;
    let targetExplode = 0;
    let currentExplode = 0;

    // Responsive resize
    function handleResize() {
        if (!container) return;
        const w = container.clientWidth;
        const h = container.clientHeight || 500;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }
    window.addEventListener('resize', handleResize);

    // Render loop
    let reqId;
    let clock = new THREE.Clock();

    function animate() {
        reqId = requestAnimationFrame(animate);
        const delta = clock.getDelta();
        const time = clock.getElapsedTime();

        controls.update();

        // Smooth explosion transition
        currentExplode += (targetExplode - currentExplode) * 0.1;
        voxels.forEach(v => {
            v.mesh.position.lerpVectors(v.basePos, v.explodePos, currentExplode);
            if (currentExplode > 0.05) {
                v.mesh.rotation.x = currentExplode * 0.5;
                v.mesh.rotation.y = currentExplode * 0.7;
            } else {
                v.mesh.rotation.set(0, 0, 0);
            }
        });

        // Floating particles
        particles.rotation.y = time * 0.03;
        ring.rotation.z = time * 0.1;

        renderer.render(scene, camera);
    }
    animate();

    // Public API for Controls
    return {
        setTheme(themeKey) {
            if (!MATERIAL_THEMES[themeKey]) return;
            currentTheme = themeKey;
            const def = MATERIAL_THEMES[themeKey];
            activeMat.color.setHex(def.color);
            activeMat.roughness = def.roughness;
            activeMat.metalness = def.metalness;
            activeMat.clearcoat = def.clearcoat;
            activeMat.emissive.setHex(def.emissive);
            ringMat.color.setHex(def.color === 0x18181b ? 0x06b6d4 : def.color);
        },
        toggleExplode() {
            isExploded = !isExploded;
            targetExplode = isExploded ? 1.0 : 0.0;
            return isExploded;
        },
        toggleAutoRotate() {
            controls.autoRotate = !controls.autoRotate;
            return controls.autoRotate;
        },
        resetCamera() {
            camera.position.set(4.5, 3.8, 5.5);
            controls.target.set(0, 0, 0);
            controls.update();
        },
        destroy() {
            cancelAnimationFrame(reqId);
            window.removeEventListener('resize', handleResize);
            renderer.dispose();
            if (container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
        }
    };
}

/**
 * Dual Text 3D Optical Illusion Simulator
 */
export function initDualTextSimulator(containerSelector, initialText1 = 'AMOUR', initialText2 = 'TOUJOURS') {
    const container = document.querySelector(containerSelector);
    if (!container) return null;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(4, 2.5, 4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2.0;

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xfff5ea, 2.5);
    dirLight.position.set(5, 7, 5);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const cyanLight = new THREE.DirectionalLight(0x06b6d4, 1.8);
    cyanLight.position.set(-4, -2, -4);
    scene.add(cyanLight);

    // Sculpture Group
    const illusionGroup = new THREE.Group();
    scene.add(illusionGroup);

    // Ground platform with shadow
    const floorGeo = new THREE.CylinderGeometry(2, 2.1, 0.1, 32);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -0.8;
    floor.receiveShadow = true;
    scene.add(floor);

    // Procedural Dual Illusion Geometry using stepped block columns
    function buildIllusion(t1, t2) {
        // Clear old children
        while (illusionGroup.children.length > 0) {
            illusionGroup.remove(illusionGroup.children[0]);
        }

        const len = Math.max(t1.length, t2.length, 4);
        const mat = new THREE.MeshPhysicalMaterial({
            color: 0xf59e0b,
            roughness: 0.25,
            metalness: 0.6,
            clearcoat: 0.3
        });

        const colGeo = new THREE.BoxGeometry(0.2, 1.2, 0.2);

        for (let i = 0; i < len; i++) {
            const charCode1 = (t1[i] || 'A').charCodeAt(0);
            const charCode2 = (t2[i] || 'B').charCodeAt(0);

            const x = (i - (len - 1) / 2) * 0.45;
            const z = ((charCode1 % 5) - 2) * 0.25;
            const y = ((charCode2 % 4) * 0.15);

            const col = new THREE.Mesh(colGeo, mat);
            col.position.set(x, y - 0.2, z);
            col.castShadow = true;
            illusionGroup.add(col);

            // Cross beam creating dual-projection silhouette
            const beamGeo = new THREE.BoxGeometry(0.35, 0.18, 0.35);
            const beam = new THREE.Mesh(beamGeo, mat);
            beam.position.set(x, y + 0.4, z);
            beam.castShadow = true;
            illusionGroup.add(beam);
        }
    }

    buildIllusion(initialText1, initialText2);

    let reqId;
    function renderLoop() {
        reqId = requestAnimationFrame(renderLoop);
        controls.update();
        renderer.render(scene, camera);
    }
    renderLoop();

    return {
        updateTexts(t1, t2) {
            buildIllusion(t1, t2);
        },
        viewFromLeft() {
            camera.position.set(-4.5, 0.5, 0);
            controls.target.set(0, 0, 0);
            controls.update();
        },
        viewFromRight() {
            camera.position.set(0, 0.5, 4.5);
            controls.target.set(0, 0, 0);
            controls.update();
        },
        destroy() {
            cancelAnimationFrame(reqId);
            renderer.dispose();
        }
    };
}

/**
 * Topographic 3D Relief Terrain Simulator (Perlin procedural ridges)
 */
export function initReliefMapSimulator(containerSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return null;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(3.5, 4.0, 3.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.4;

    const ambient = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xffedd5, 2.8);
    sun.position.set(5, 8, 4);
    sun.castShadow = true;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x06b6d4, 1.5);
    rim.position.set(-5, 2, -4);
    scene.add(rim);

    // Procedural terrain grid with realistic mountain ridges & lake
    const segs = 36;
    const planeGeo = new THREE.PlaneGeometry(3.0, 3.0, segs, segs);
    planeGeo.rotateX(-Math.PI / 2);

    const pos = planeGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const r = Math.sqrt(x * x + z * z);
        const peak1 = Math.exp(-((x - 0.4)**2 + (z - 0.3)**2) * 3) * 1.1;
        const peak2 = Math.exp(-((x + 0.5)**2 + (z - 0.5)**2) * 4) * 0.85;
        const valley = Math.sin(x * 4) * Math.cos(z * 4) * 0.15;
        let y = peak1 + peak2 + valley;
        // Flatten lake border
        if (r > 1.35) {
            y *= Math.max(0, 1.5 - r) * 2;
        }
        pos.setY(i, Math.max(0.02, y));
    }
    planeGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshPhysicalMaterial({
        color: 0x22c55e,
        roughness: 0.65,
        metalness: 0.1,
        clearcoat: 0.1,
        wireframe: false
    });
    const terrain = new THREE.Mesh(planeGeo, terrainMat);
    terrain.castShadow = true;
    terrain.receiveShadow = true;
    scene.add(terrain);

    // Wood / Acrylic Plinth Base
    const baseGeo = new THREE.BoxGeometry(3.2, 0.2, 3.2);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.1;
    baseMesh.receiveShadow = true;
    scene.add(baseMesh);

    let reqId;
    function renderLoop() {
        reqId = requestAnimationFrame(renderLoop);
        controls.update();
        renderer.render(scene, camera);
    }
    renderLoop();

    return {
        toggleWireframe() {
            terrainMat.wireframe = !terrainMat.wireframe;
            return terrainMat.wireframe;
        },
        toggleAutoRotate() {
            controls.autoRotate = !controls.autoRotate;
            return controls.autoRotate;
        },
        destroy() {
            cancelAnimationFrame(reqId);
            renderer.dispose();
        }
    };
}

/**
 * 3D GPX Track Simulator
 */
export function initGpxTrackSimulator(containerSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return null;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(3.8, 3.6, 3.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.6;

    const ambient = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
    dirLight.position.set(5, 7, 5);
    scene.add(dirLight);

    // Base relief slab
    const baseGeo = new THREE.CylinderGeometry(1.8, 1.9, 0.2, 40);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.3 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = -0.1;
    scene.add(base);

    // Spline curve for GPX race track (Marathon / Trail)
    const points = [];
    const numPoints = 12;
    for (let i = 0; i < numPoints; i++) {
        const theta = (i / numPoints) * Math.PI * 2;
        const radius = 1.1 + Math.sin(i * 2.3) * 0.35;
        const x = Math.cos(theta) * radius;
        const z = Math.sin(theta) * radius;
        const y = Math.sin(i * 1.8) * 0.4 + 0.3;
        points.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(points, true);
    const tubeGeo = new THREE.TubeGeometry(curve, 100, 0.05, 12, true);
    const tubeMat = new THREE.MeshPhysicalMaterial({
        color: 0x00e5ff,
        emissive: 0x0088cc,
        roughness: 0.1,
        metalness: 0.8,
        clearcoat: 1.0
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    scene.add(tubeMesh);

    // Elevation support pillars
    for (let i = 0; i < numPoints; i += 2) {
        const pt = points[i];
        const pillarGeo = new THREE.CylinderGeometry(0.02, 0.02, pt.y, 8);
        const pillarMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
        const pillar = new THREE.Mesh(pillarGeo, pillarMat);
        pillar.position.set(pt.x, pt.y / 2, pt.z);
        scene.add(pillar);
    }

    let reqId;
    function renderLoop() {
        reqId = requestAnimationFrame(renderLoop);
        controls.update();
        renderer.render(scene, camera);
    }
    renderLoop();

    return {
        toggleAutoRotate() {
            controls.autoRotate = !controls.autoRotate;
            return controls.autoRotate;
        },
        destroy() {
            cancelAnimationFrame(reqId);
            renderer.dispose();
        }
    };
}
