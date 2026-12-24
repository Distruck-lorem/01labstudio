/**
 * 01labstudio — Three.js r188 Hero Interactive 3D Fashion Studio
 * Features:
 * 1. Reactive dark woven silk cloth wave backdrop (custom GLSL ShaderMaterial)
 * 2. Interactive 360° draggable 3D Lookbook Monolith with metallic frame,
 *    procedural engraved Authenticity Hang-Tag backplate, and live texture switcher
 * 3. Iridescent brushed-chrome orbital rings + floating sculptural knot charm
 * 4. Procedural studio RoomEnvironment IBL + atmospheric studio dust particles
 */

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const container = document.getElementById("heroCanvasWrap");
const fallbackWrap = document.getElementById("heroFallbackWrap");

if (container) {
    initHeroStudio();
}

function initHeroStudio() {
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
        });
    } catch (err) {
        console.warn("[01labstudio] WebGL unavailable for hero studio, keeping fallback image.", err);
        return;
    }

    // Cap DPR at 1.5 for crisp visuals while keeping GPU fill-rate light across devices
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    // Hide fallback static image once WebGL canvas is mounted
    if (fallbackWrap) {
        fallbackWrap.classList.add("is-webgl-ready");
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070707, 0.055);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0.15, 7.6);

    // Procedural Studio IBL Environment for realistic brushed chrome reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.88;
    pmremGenerator.dispose();

    // Pure Monochrome Studio Lighting Rig (Key, Rim, Silver Accent)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.36);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.45);
    keyLight.position.set(4.5, 5.5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4d4d4, 1.6);
    rimLight.position.set(-5, 3, -3.5);
    scene.add(rimLight);

    const silverAccentLight = new THREE.PointLight(0xffffff, 14, 14, 2);
    silverAccentLight.position.set(3.8, -2.2, 3.2);
    scene.add(silverAccentLight);

    // =========================================================================
    // 1. Reactive Woven Obsidian Silk Cloth Wave Backdrop (GLSL ShaderMaterial)
    // =========================================================================
    const clothGeo = new THREE.PlaneGeometry(24, 15, 64, 40);
    const clothUniforms = {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uPulse: { value: 0 },
        uColorDeep: { value: new THREE.Color(0x070707) },
        uColorMid: { value: new THREE.Color(0x161616) },
        uColorSheen: { value: new THREE.Color(0x454545) },
        uColorVolt: { value: new THREE.Color(0xededed) },
    };

    const clothMat = new THREE.ShaderMaterial({
        uniforms: clothUniforms,
        vertexShader: /* glsl */ `
            uniform float uTime;
            uniform vec2 uMouse;
            uniform float uPulse;
            varying vec2 vUv;
            varying float vElev;
            varying float vRipple;

            void main() {
                vUv = uv;
                vec3 pos = position;

                // Flowing draped silk waves
                float w1 = sin(pos.x * 0.42 + uTime * 0.55) * cos(pos.y * 0.36 + uTime * 0.35) * 0.48;
                float w2 = sin(pos.x * 0.95 - pos.y * 0.72 + uTime * 0.85) * 0.20;
                float w3 = cos(pos.x * 1.7 + pos.y * 1.25 - uTime * 0.65) * 0.08;

                // Pointer interactive ripple
                vec2 mouseWorld = vec2(uMouse.x * 8.0, uMouse.y * 4.8);
                float dist = length(pos.xy - mouseWorld);
                float ripple = sin(dist * 2.2 - uTime * 3.4) * exp(-dist * 0.38) * 0.42;
                float transitionWave = sin(dist * 1.8 - uTime * 6.0) * exp(-dist * 0.25) * uPulse * 0.45;

                float elev = w1 + w2 + w3 + ripple + transitionWave;
                pos.z += elev;

                vElev = elev;
                vRipple = exp(-dist * 0.45);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
        `,
        fragmentShader: /* glsl */ `
            uniform float uTime;
            uniform vec3 uColorDeep;
            uniform vec3 uColorMid;
            uniform vec3 uColorSheen;
            uniform vec3 uColorVolt;
            varying vec2 vUv;
            varying float vElev;
            varying float vRipple;

            void main() {
                // Fine diagonal woven twill grain
                float weaveA = sin((vUv.x * 320.0 + vUv.y * 320.0));
                float weaveB = sin((vUv.x * 320.0 - vUv.y * 320.0));
                float weave = (weaveA * 0.5 + weaveB * 0.5) * 0.04;

                float crest = smoothstep(-0.55, 0.65, vElev);
                vec3 col = mix(uColorDeep, uColorMid, crest);

                // Silk specular fold sheen
                float sheen = pow(smoothstep(0.18, 0.72, vElev), 2.4);
                col = mix(col, uColorSheen, sheen * 0.48);

                // Subtle acid-volt rim reflection near cursor ripple
                col += uColorVolt * (vRipple * 0.075 + pow(sheen, 3.0) * 0.035);
                col += weave * (0.25 + sheen * 0.5);

                // Radial studio edge darkening
                float vig = smoothstep(0.92, 0.18, length(vUv - 0.5) * 1.35);
                col *= mix(0.42, 1.0, vig);

                gl_FragColor = vec4(col, 1.0);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }
        `,
    });

    const clothMesh = new THREE.Mesh(clothGeo, clothMat);
    clothMesh.position.set(0, 0, -4.4);
    clothMesh.frustumCulled = false;
    scene.add(clothMesh);

    // =========================================================================
    // 2. Interactive 3D Lookbook Prism + Brushed-Chrome Frame + Spec Backplate
    // =========================================================================
    const showcaseRoot = new THREE.Group();
    scene.add(showcaseRoot);

    const showcasePivot = new THREE.Group();
    showcaseRoot.add(showcasePivot);

    // Texture Loader & Cache for Lookbook Switcher
    const textureLoader = new THREE.TextureLoader();
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const lookUrls = [
        "assets/images/hero.webp",
        "assets/images/cat-hoodie.webp",
        "assets/images/cat-jacket.webp",
        "assets/images/cat-sepatu.webp",
    ];

    const loadedTextures = new Map();
    function loadLookTexture(url) {
        if (loadedTextures.has(url)) return loadedTextures.get(url);
        const tex = textureLoader.load(url, (loaded) => {
            if (loaded.image && loaded.image.width && loaded.image.height) {
                if (cardUniforms.uTexA.value === loaded) {
                    cardUniforms.uTexAspectA.value = loaded.image.width / loaded.image.height;
                }
                if (cardUniforms.uTexB.value === loaded) {
                    cardUniforms.uTexAspectB.value = loaded.image.width / loaded.image.height;
                }
            }
        });
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        loadedTextures.set(url, tex);
        return tex;
    }

    const initialTex = loadLookTexture(lookUrls[0]);
    // Preload other lookbook textures quietly for instant transitions
    lookUrls.slice(1).forEach(loadLookTexture);

    const cardWidth = 2.65;
    const cardHeight = 3.35;
    const cardAspect = cardWidth / cardHeight;

    const cardUniforms = {
        uTexA: { value: initialTex },
        uTexB: { value: initialTex },
        uTexAspectA: { value: 1.0 },
        uTexAspectB: { value: 1.0 },
        uCardAspect: { value: cardAspect },
        uMix: { value: 0.0 },
        uTime: { value: 0.0 },
        uHover: { value: 0.0 },
    };

    const frontFaceGeo = new THREE.PlaneGeometry(cardWidth, cardHeight, 24, 24);
    const frontFaceMat = new THREE.ShaderMaterial({
        uniforms: cardUniforms,
        transparent: true,
        vertexShader: /* glsl */ `
            uniform float uTime;
            uniform float uMix;
            varying vec2 vUv;
            void main() {
                vUv = uv;
                vec3 pos = position;
                // Subtle cloth bend during lookbook swap
                float swapWave = sin(uMix * 3.14159) * sin(uv.y * 6.0 + uTime * 8.0) * 0.07;
                pos.z += swapWave;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
        `,
        fragmentShader: /* glsl */ `
            uniform sampler2D uTexA;
            uniform sampler2D uTexB;
            uniform float uTexAspectA;
            uniform float uTexAspectB;
            uniform float uCardAspect;
            uniform float uMix;
            uniform float uTime;
            uniform float uHover;
            varying vec2 vUv;

            vec2 coverUv(vec2 uv, float imgAspect, float planeAspect) {
                vec2 outUv = uv;
                if (imgAspect > planeAspect) {
                    float scale = planeAspect / imgAspect;
                    outUv.x = uv.x * scale + (1.0 - scale) * 0.5;
                } else {
                    float scale = imgAspect / planeAspect;
                    outUv.y = uv.y * scale + (1.0 - scale) * 0.5;
                }
                return outUv;
            }

            float roundedBoxSDF(vec2 p, vec2 b, float r) {
                vec2 q = abs(p) - b + vec2(r);
                return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
            }

            void main() {
                // Rounded editorial card mask
                vec2 p = vUv - 0.5;
                float sdf = roundedBoxSDF(p, vec2(0.485, 0.485), 0.055);
                float alpha = 1.0 - smoothstep(-0.004, 0.004, sdf);
                if (alpha < 0.01) discard;

                vec2 uvA = coverUv(vUv, uTexAspectA, uCardAspect);
                vec2 uvB = coverUv(vUv, uTexAspectB, uCardAspect);

                // Subtle silver refraction shift during transition or hover
                float shift = (sin(uMix * 3.14159) * 0.01) + (uHover * 0.0018);
                vec3 colA = texture2D(uTexA, uvA + vec2(shift * 0.5, 0.0)).rgb;
                vec3 colB = texture2D(uTexB, uvB - vec2(shift * 0.5, 0.0)).rgb;

                vec3 col = mix(colA, colB, smoothstep(0.0, 1.0, uMix));

                // Diagonal glossy glass sheen sweep (pure white studio glint)
                float sweep = sin((vUv.x * 1.4 + vUv.y * 0.9) * 3.0 - uTime * 1.15);
                float glint = smoothstep(0.92, 1.0, sweep) * (0.09 + uHover * 0.14);
                col += vec3(0.96, 0.96, 0.96) * glint;

                // Crisp monochrome silver inner rim highlight
                float innerRim = smoothstep(-0.022, -0.004, sdf);
                col += vec3(0.94, 0.94, 0.94) * innerRim * (0.16 + uHover * 0.2);

                gl_FragColor = vec4(col, alpha);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }
        `,
    });

    const frontCardMesh = new THREE.Mesh(frontFaceGeo, frontFaceMat);
    // Chassis ExtrudeGeometry spans z = [-0.085, +0.085] (depth 0.12 + 2 * bevelThickness 0.025)
    frontCardMesh.position.z = 0.102;
    showcasePivot.add(frontCardMesh);

    // Sculpted Brushed-Titanium Chassis Slab behind the lookbook photo
    const chassisGeo = createRoundedSlabGeometry(cardWidth + 0.12, cardHeight + 0.12, 0.12, 0.16);
    const chassisMat = new THREE.MeshPhysicalMaterial({
        color: 0x181818,
        metalness: 0.94,
        roughness: 0.2,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
    });
    const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
    showcasePivot.add(chassisMesh);

    // Back Face: Procedural Engraved Authenticity Garment Tag CanvasTexture
    const backTagTex = createSpecTagTexture("ARCHIVE 01 — ESSENTIALS KNIT");
    const backFaceGeo = new THREE.PlaneGeometry(cardWidth * 0.94, cardHeight * 0.94);
    const backFaceMat = new THREE.MeshStandardMaterial({
        map: backTagTex,
        roughness: 0.34,
        metalness: 0.35,
    });
    const backCardMesh = new THREE.Mesh(backFaceGeo, backFaceMat);
    backCardMesh.rotation.y = Math.PI;
    backCardMesh.position.z = -0.096;
    showcasePivot.add(backCardMesh);

    // Polished Silver Corner Hardware Pin (Streetwear Hang-Tag Eyelet Detail)
    const pinGeo = new THREE.TorusGeometry(0.11, 0.024, 16, 36);
    const pinMat = new THREE.MeshPhysicalMaterial({
        color: 0xf5f5f5,
        emissive: 0x666666,
        emissiveIntensity: 0.45,
        metalness: 0.96,
        roughness: 0.1,
    });
    const pinMesh = new THREE.Mesh(pinGeo, pinMat);
    pinMesh.position.set(cardWidth * 0.42, cardHeight * 0.44, 0.108);
    showcasePivot.add(pinMesh);

    // =========================================================================
    // 3. Sculptural Mirror-Chrome Orbital Rings & Pendant TorusKnot
    // =========================================================================
    const chromeRingMat = new THREE.MeshPhysicalMaterial({
        color: 0xededed,
        metalness: 0.98,
        roughness: 0.07,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
    });

    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.022, 20, 120), chromeRingMat);
    ringOuter.rotation.set(Math.PI * 0.36, -Math.PI * 0.14, 0);
    showcaseRoot.add(ringOuter);

    const ringInner = new THREE.Mesh(
        new THREE.TorusGeometry(2.05, 0.012, 16, 100),
        new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            emissive: 0x525252,
            emissiveIntensity: 0.38,
            metalness: 0.95,
            roughness: 0.12,
        })
    );
    ringInner.rotation.set(-Math.PI * 0.32, Math.PI * 0.25, 0);
    showcaseRoot.add(ringInner);

    // Sculptural Liquid Chrome Fashion Knot Charm
    const knotCharm = new THREE.Mesh(new THREE.TorusKnotGeometry(0.32, 0.095, 110, 20), chromeRingMat);
    knotCharm.position.set(1.95, 1.55, 0.45);
    showcaseRoot.add(knotCharm);

    // Secondary Geometric Chrome Stud
    const studCharm = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), chromeRingMat);
    studCharm.position.set(-1.92, -1.42, 0.55);
    showcaseRoot.add(studCharm);

    // =========================================================================
    // 4. Atmospheric Atelier Micro-Particles (Soft Glow Shader)
    // =========================================================================
    const particleCount = 96;
    const pPositions = new Float32Array(particleCount * 3);
    const pScales = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
        pPositions[i * 3 + 0] = (Math.random() - 0.5) * 16;
        pPositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        pPositions[i * 3 + 2] = (Math.random() - 0.5) * 7 - 1;
        pScales[i] = 0.6 + Math.random() * 1.8;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute("aScale", new THREE.BufferAttribute(pScales, 1));

    const particleMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
            uTime: { value: 0 },
            uPixelRatio: { value: dpr },
        },
        vertexShader: /* glsl */ `
            attribute float aScale;
            uniform float uTime;
            uniform float uPixelRatio;
            varying float vAlpha;
            void main() {
                vec3 pos = position;
                pos.y += sin(uTime * 0.4 + position.x * 0.8) * 0.28;
                pos.x += cos(uTime * 0.3 + position.y * 0.6) * 0.18;
                vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                gl_Position = projectionMatrix * mvPosition;
                gl_PointSize = aScale * 18.0 * uPixelRatio * (1.0 / -mvPosition.z);
                vAlpha = 0.25 + 0.45 * (sin(uTime * 1.4 + position.x * 2.0) * 0.5 + 0.5);
            }
        `,
        fragmentShader: /* glsl */ `
            varying float vAlpha;
            void main() {
                float d = length(gl_PointCoord - 0.5);
                float strength = smoothstep(0.5, 0.05, d);
                vec3 col = vec3(0.92, 0.92, 0.92);
                gl_FragColor = vec4(col, strength * vAlpha * 0.62);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }
        `,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // =========================================================================
    // 5. Interactive Drag-to-Spin (Desktop + Native-Feel Mobile Touch) & Switcher
    // =========================================================================
    const pointerNDC = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);
    let activePointerId = null;
    let isDragging = false;
    let dragMode = null; // null | "spin" | "scroll"
    let startPointerX = 0;
    let startPointerY = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let userRotY = -0.22;
    let userRotX = 0.04;
    let velRotY = 0;
    let velRotX = 0;
    let isHoveredCard = false;

    const raycaster = new THREE.Raycaster();
    const pickTargets = [frontCardMesh, chassisMesh, backCardMesh];

    function updatePointerNDC(clientX, clientY) {
        const rect = renderer.domElement.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }

    function endHeroDrag() {
        if (activePointerId !== null && container.hasPointerCapture && container.hasPointerCapture(activePointerId)) {
            try {
                container.releasePointerCapture(activePointerId);
            } catch (_) {
                // Ignore if already released
            }
        }
        activePointerId = null;
        isDragging = false;
        dragMode = null;
    }

    container.addEventListener("pointerdown", (e) => {
        if (activePointerId !== null) return;
        activePointerId = e.pointerId;
        isDragging = true;
        startPointerX = e.clientX;
        startPointerY = e.clientY;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        velRotY = 0;
        velRotX = 0;
        updatePointerNDC(e.clientX, e.clientY);

        // On mouse, spin immediately; on touch, spin immediately if touching the 3D monolith directly,
        // otherwise wait a few pixels to distinguish horizontal spin vs vertical page scroll.
        if (e.pointerType !== "touch") {
            dragMode = "spin";
            if (container.setPointerCapture) {
                try { container.setPointerCapture(e.pointerId); } catch (_) {}
            }
        } else {
            raycaster.setFromCamera(pointerNDC, camera);
            const directHit = raycaster.intersectObjects(pickTargets, false).length > 0;
            dragMode = directHit ? "spin" : null;
        }
    });

    window.addEventListener("pointermove", (e) => {
        updatePointerNDC(e.clientX, e.clientY);
        if (!isDragging || e.pointerId !== activePointerId) return;

        const totalDx = e.clientX - startPointerX;
        const totalDy = e.clientY - startPointerY;

        if (dragMode === null) {
            if (Math.abs(totalDx) < 5 && Math.abs(totalDy) < 5) return;
            if (Math.abs(totalDx) >= Math.abs(totalDy) * 0.85) {
                dragMode = "spin";
                if (container.setPointerCapture) {
                    try { container.setPointerCapture(e.pointerId); } catch (_) {}
                }
            } else {
                // Vertical swipe outside card -> yield cleanly to native mobile page scroll
                dragMode = "scroll";
                endHeroDrag();
                return;
            }
        }

        if (dragMode !== "spin") return;

        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;

        const isTouch = e.pointerType === "touch";
        const sensY = isTouch ? 0.0145 : 0.0085;
        const sensX = isTouch ? 0.008 : 0.0055;

        velRotY = dx * sensY;
        velRotX = dy * sensX;
        userRotY += velRotY;
        userRotX = THREE.MathUtils.clamp(userRotX + velRotX, -0.58, 0.58);
    });

    // Prevent iOS Safari / Android Chrome from hijacking touch swipes once spinning the 3D monolith
    container.addEventListener(
        "touchmove",
        (e) => {
            if (isDragging && dragMode === "spin") {
                e.preventDefault();
            }
        },
        { passive: false }
    );

    window.addEventListener("pointerup", (e) => {
        if (e.pointerId === activePointerId) {
            // Add subtle extra fling impulse on touch release so one flick can spin 180°–360°
            if (e.pointerType === "touch" && dragMode === "spin") {
                velRotY *= 1.35;
            }
            endHeroDrag();
        }
    });

    window.addEventListener("pointercancel", (e) => {
        if (e.pointerId === activePointerId) {
            endHeroDrag();
        }
    });

    // Lookbook Chip Switcher
    let mixAnimActive = false;
    let mixProgress = 1;
    let pulseEnergy = 0;
    const lookChips = document.querySelectorAll(".hero-look-switcher .look-chip");

    lookChips.forEach((chip) => {
        chip.addEventListener("click", () => {
            const url = chip.getAttribute("data-img");
            const label = chip.getAttribute("data-label") || "01LAB ARCHIVE";
            if (!url) return;

            lookChips.forEach((c) => c.classList.remove("active"));
            chip.classList.add("active");

            const nextTex = loadLookTexture(url);
            cardUniforms.uTexA.value = cardUniforms.uTexB.value;
            cardUniforms.uTexAspectA.value = cardUniforms.uTexAspectB.value;
            cardUniforms.uTexB.value = nextTex;
            if (nextTex.image && nextTex.image.width && nextTex.image.height) {
                cardUniforms.uTexAspectB.value = nextTex.image.width / nextTex.image.height;
            }
            cardUniforms.uMix.value = 0;
            mixProgress = 0;
            mixAnimActive = true;
            pulseEnergy = 1.0;

            // Give the 3D monolith a slick full-turn fashion flourish
            velRotY += 0.22;

            // Update engraved backplate label
            const newBack = createSpecTagTexture(label);
            if (backFaceMat.map) backFaceMat.map.dispose();
            backFaceMat.map = newBack;
            backFaceMat.needsUpdate = true;
        });
    });

    // Responsive Layout Positioning
    function updateLayout() {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);

        if (w <= 768) {
            showcaseRoot.position.set(0, -1.78, -0.45);
            showcaseRoot.scale.setScalar(0.68);
        } else if (w <= 1080) {
            showcaseRoot.position.set(0, -1.35, -0.4);
            showcaseRoot.scale.setScalar(0.74);
        } else {
            const offset = THREE.MathUtils.clamp((w - 1080) / 380, 0, 1);
            showcaseRoot.position.set(1.75 + offset * 0.42, 0.08, 0.15);
            showcaseRoot.scale.setScalar(0.95 + offset * 0.08);
        }
    }
    updateLayout();

    const resizeObserver = new ResizeObserver(updateLayout);
    resizeObserver.observe(container);

    // Pause rendering when hero scrolled completely offscreen
    let isHeroVisible = true;
    const visibilityObserver = new IntersectionObserver(
        (entries) => {
            isHeroVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.02 }
    );
    visibilityObserver.observe(container);

    // =========================================================================
    // 6. Main Animation Loop (THREE.Timer + renderer.setAnimationLoop)
    // =========================================================================
    const timer = new THREE.Timer();
    timer.connect(document);

    function animate() {
        timer.update();
        if (!isHeroVisible) return;

        const dt = Math.min(timer.getDelta(), 0.05);
        const elapsed = timer.getElapsed();

        smoothPointer.lerp(pointerNDC, 1 - Math.exp(-5.5 * dt));

        // Raycast hover check on the 3D monolith
        if (!isDragging) {
            raycaster.setFromCamera(pointerNDC, camera);
            const hits = raycaster.intersectObject(frontCardMesh, false);
            isHoveredCard = hits.length > 0;
        }

        // Update shader uniforms
        clothUniforms.uTime.value = elapsed;
        clothUniforms.uMouse.value.copy(smoothPointer);
        pulseEnergy = Math.max(0, pulseEnergy - dt * 1.4);
        clothUniforms.uPulse.value = pulseEnergy;

        cardUniforms.uTime.value = elapsed;
        cardUniforms.uHover.value = THREE.MathUtils.lerp(
            cardUniforms.uHover.value,
            isHoveredCard ? 1.0 : 0.0,
            1 - Math.exp(-8 * dt)
        );

        if (mixAnimActive) {
            mixProgress = Math.min(1, mixProgress + dt * 2.4);
            cardUniforms.uMix.value = mixProgress;
            if (mixProgress >= 1) mixAnimActive = false;
        }

        particleMat.uniforms.uTime.value = elapsed;

        // Smooth rotational inertia & idle editorial levitation
        if (!isDragging) {
            userRotY += velRotY;
            userRotX = THREE.MathUtils.clamp(userRotX + velRotX, -0.55, 0.55);
            velRotY *= Math.exp(-3.4 * dt);
            velRotX *= Math.exp(-4.0 * dt);
            // Gentle ambient drift when nearly still
            if (Math.abs(velRotY) < 0.002) {
                userRotY += Math.sin(elapsed * 0.45) * 0.0008;
            }
        }

        const scrollFactor = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.2);
        const targetRotY = userRotY + smoothPointer.x * 0.22;
        const targetRotX = userRotX - smoothPointer.y * 0.14 + scrollFactor * 0.25;

        showcasePivot.rotation.y = THREE.MathUtils.lerp(showcasePivot.rotation.y, targetRotY, 1 - Math.exp(-8 * dt));
        showcasePivot.rotation.x = THREE.MathUtils.lerp(showcasePivot.rotation.x, targetRotX, 1 - Math.exp(-8 * dt));
        showcasePivot.position.y = Math.sin(elapsed * 1.15) * 0.11 - scrollFactor * 0.55;

        // Orbital rings & charms
        ringOuter.rotation.z = elapsed * 0.22;
        ringOuter.rotation.x = Math.PI * 0.36 + Math.sin(elapsed * 0.5) * 0.08 + smoothPointer.y * 0.12;
        ringInner.rotation.z = -elapsed * 0.34;
        ringInner.rotation.y = Math.PI * 0.25 + Math.cos(elapsed * 0.45) * 0.12;

        knotCharm.rotation.x = elapsed * 0.55;
        knotCharm.rotation.y = elapsed * 0.72;
        knotCharm.position.y = 1.55 + Math.sin(elapsed * 1.4) * 0.14;

        studCharm.rotation.y = -elapsed * 0.8;
        studCharm.rotation.z = elapsed * 0.45;
        studCharm.position.y = -1.42 + Math.cos(elapsed * 1.3) * 0.12;

        // Subtle camera breathing parallax
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, smoothPointer.x * 0.28, 1 - Math.exp(-3.5 * dt));
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.15 + smoothPointer.y * 0.18, 1 - Math.exp(-3.5 * dt));
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
    }

    renderer.setAnimationLoop(animate);
}

/**
 * Helper: Build a beveled rounded-rectangle slab ExtrudeGeometry centered at origin
 */
function createRoundedSlabGeometry(w, h, depth, radius) {
    const shape = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    shape.moveTo(x + radius, y);
    shape.lineTo(x + w - radius, y);
    shape.quadraticCurveTo(x + w, y, x + w, y + radius);
    shape.lineTo(x + w, y + h - radius);
    shape.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    shape.lineTo(x + radius, y + h);
    shape.quadraticCurveTo(x, y + h, x, y + h - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);

    const geo = new THREE.ExtrudeGeometry(shape, {
        depth: depth,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.022,
        bevelSegments: 4,
    });
    geo.center();
    return geo;
}

/**
 * Helper: Procedural High-Fashion Garment Authenticity Hang-Tag Backplate
 */
function createSpecTagTexture(archiveLabel) {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 960;
    const ctx = canvas.getContext("2d");

    // Brushed obsidian metal base
    const grad = ctx.createLinearGradient(0, 0, 768, 960);
    grad.addColorStop(0, "#111111");
    grad.addColorStop(0.5, "#1c1c1c");
    grad.addColorStop(1, "#0b0b0b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 960);

    // Subtle hairline grid lines
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for (let x = 48; x < 768; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 48);
        ctx.lineTo(x, 912);
        ctx.stroke();
    }

    // Outer technical border (pure monochrome silver-white)
    ctx.strokeStyle = "rgba(255,255,255,0.58)";
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, 684, 876);

    // Top Header
    ctx.fillStyle = "#e5e5e5";
    ctx.font = "700 24px 'Space Mono', monospace";
    ctx.fillText("01LABSTUDIO // SPECIMEN AUTHENTICITY", 78, 112);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 68px 'Syne', sans-serif";
    ctx.fillText("ARCHIVE 01", 74, 210);

    ctx.fillStyle = "#a3a3a3";
    ctx.font = "600 22px 'Space Mono', monospace";
    ctx.fillText(String(archiveLabel || "CURATED PRELOVED APPAREL").toUpperCase(), 78, 258);

    // Divider
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(78, 304);
    ctx.lineTo(690, 304);
    ctx.stroke();

    // Spec Matrix
    const specs = [
        ["ORIGIN", "GKB GRESIK // EST. 2019"],
        ["EDITION", "1 OF 1 SINGLE CURATION"],
        ["HYGIENE", "DEEP SANITIZED LAUNDRY"],
        ["STATUS", "READY TO WEAR // VERIFIED"],
        ["CHANNEL", "SHOPEE & WHATSAPP OFFICIAL"],
    ];

    let y = 372;
    specs.forEach(([k, v]) => {
        ctx.fillStyle = "#71717d";
        ctx.font = "700 20px 'Space Mono', monospace";
        ctx.fillText(k, 78, y);

        ctx.fillStyle = "#f5f4f0";
        ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(v, 240, y);

        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(78, y + 26);
        ctx.lineTo(690, y + 26);
        ctx.stroke();
        y += 68;
    });

    // Stylized Fashion Barcode at bottom
    ctx.fillStyle = "#f5f4f0";
    const barPattern = [4, 2, 6, 3, 2, 8, 2, 4, 3, 6, 2, 2, 7, 3, 4, 2, 5, 3, 2, 6, 4, 2, 8, 3, 4, 2, 6, 3, 2, 5];
    let bx = 78;
    barPattern.forEach((w, idx) => {
        const bw = w * 3.1;
        if (idx % 2 === 0) {
            ctx.fillRect(bx, 745, bw, 96);
        }
        bx += bw + 4;
    });

    ctx.fillStyle = "#d4d4d4";
    ctx.font = "700 18px 'Space Mono', monospace";
    ctx.fillText("01-LAB-2019-GRESIK-CURATED", 78, 876);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
}
