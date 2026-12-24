/**
 * 01labstudio — Three.js r188 Photorealistic & Lightweight 3D Fashion Gallery Runway
 * Features:
 * - Precision beveled rounded-corner brushed aluminum frames (zero square-corner artifacts)
 * - Soft overhead gallery softbox lighting + studio spotlight pool on micro-grained dark concrete floor
 * - Zero-pass faux floor reflections + soft contact shadows (photorealistic depth at minimal GPU cost)
 * - Wide 3-card gallery perspective: flanking collections angle naturally toward viewer with smooth drag inertia
 * - Strict performance hygiene: shared geometries/textures, capped DPR (<= 1.5), offscreen pause, clean disposal
 */

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const FALLBACK_CATEGORIES = [
    {
        judul: "Hoodie Tjakep",
        deskripsi: "Heavyweight hoodies vintage, graphic fleece & boxy fit.",
        link: "https://shopee.co.id/01labstudio?shopCollection=252840687#product_list",
        gambar: "assets/images/cat-hoodie.webp",
    },
    {
        judul: "Sweatshirt Hangat",
        deskripsi: "Crewneck vintage terawat, bahan lembut, dan nyaman dipakai.",
        link: "https://shopee.co.id/01labstudio?shopCollection=252840729#product_list",
        gambar: "assets/images/cat-sweatshirt.webp",
    },
    {
        judul: "Kerapihan",
        deskripsi: "Kemeja, flannel, polo & busana rapi formal-kasual.",
        link: "https://shopee.co.id/01labstudio?shopCollection=252840861#product_list",
        gambar: "assets/images/cat-kerapihan.webp",
    },
    {
        judul: "T-shirt Pintek",
        deskripsi: "Kaos vintage print retro, band tee & graphic streetwear.",
        link: "https://shopee.co.id/01labstudio?shopCollection=252840942#product_list",
        gambar: "assets/images/cat-tshirt.webp",
    },
    {
        judul: "Jacket Nyentil",
        deskripsi: "Varsity, windbreaker, track top, dan jaket outerwear unik.",
        link: "https://shopee.co.id/01labstudio?shopCollection=252840974#product_list",
        gambar: "assets/images/cat-jacket.webp",
    },
    {
        judul: "Sepatu Mbois",
        deskripsi: "Sneakers pilihan terkurasi, bersih siap diajak jalan.",
        link: "https://shopee.co.id/01labstudio?shopCollection=252840998#product_list",
        gambar: "assets/images/cat-sepatu.webp",
    },
];

const container = document.getElementById("runwayCanvasContainer");
const prevBtn = document.getElementById("runwayPrev");
const nextBtn = document.getElementById("runwayNext");
const counterEl = document.getElementById("runwayCounter");
const titleEl = document.getElementById("runwayActiveTitle");
const descEl = document.getElementById("runwayActiveDesc");
const ctaEl = document.getElementById("runwayShopeeCta");
const dotsEl = document.getElementById("runwayDots");

if (container) {
    initRunwayStage();
}

function initRunwayStage() {
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
        });
    } catch (err) {
        console.warn("[01labstudio] WebGL unavailable for 3D runway, falling back to grid.", err);
        const stage = document.getElementById("runwayStageWrap");
        const grid = document.getElementById("categoriesGridWrap");
        if (stage) stage.classList.add("is-hidden");
        if (grid) grid.classList.remove("is-hidden");
        return;
    }

    // Cap DPR at 1.5 for crisp visuals with ~44% less GPU fill-rate than 2x Retina
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth || 960, container.clientHeight || 508);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070708);
    scene.fog = new THREE.FogExp2(0x070708, 0.062);

    const camera = new THREE.PerspectiveCamera(
        35,
        (container.clientWidth || 960) / (container.clientHeight || 508),
        0.1,
        45
    );
    camera.position.set(0, 0.42, 10.6);
    camera.lookAt(0, -0.1, 0);

    // Procedural Studio IBL Environment (baked once, PMREM disposed immediately)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.62;
    pmremGenerator.dispose();

    // Minimalist Gallery Studio Lighting (no heavy shadow maps needed)
    scene.add(new THREE.AmbientLight(0xffffff, 0.28));

    const overheadKey = new THREE.DirectionalLight(0xffffff, 2.2);
    overheadKey.position.set(1.2, 7.5, 5.5);
    scene.add(overheadKey);

    const sideRim = new THREE.DirectionalLight(0xd4d4d8, 0.95);
    sideRim.position.set(-6, 3.5, -2.5);
    scene.add(sideRim);

    const centerSpot = new THREE.PointLight(0xffffff, 22, 14, 2);
    centerSpot.position.set(0, 3.8, 4.8);
    scene.add(centerSpot);

    // =========================================================================
    // 1. Photorealistic Dark Polished Concrete Showroom Floor & Overhead Softbox
    // =========================================================================
    const floorTextures = createPolishedConcreteTextures();
    const floorMat = new THREE.MeshStandardMaterial({
        map: floorTextures.colorMap,
        roughnessMap: floorTextures.roughnessMap,
        roughness: 0.42,
        metalness: 0.18,
    });
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(34, 28), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, -1.96, 0);
    scene.add(floorMesh);

    // Subtle soft radial gallery spotlight pool painted onto the center floor
    const spotPoolTex = createRadialGlowTexture(256, "rgba(255,255,255,0.14)", "rgba(255,255,255,0.04)", "rgba(0,0,0,0)");
    const spotPoolMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(11.5, 9.0),
        new THREE.MeshBasicMaterial({
            map: spotPoolTex,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
        })
    );
    spotPoolMesh.rotation.x = -Math.PI / 2;
    spotPoolMesh.position.set(0, -1.952, 2.4);
    scene.add(spotPoolMesh);

    // Ultra-subtle recessed architectural hairline metal inlay on the showroom floor
    const floorInlay = new THREE.Mesh(
        new THREE.RingGeometry(4.65, 4.685, 96),
        new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.08,
            depthWrite: false,
        })
    );
    floorInlay.rotation.x = -Math.PI / 2;
    floorInlay.position.set(0, -1.954, 0);
    scene.add(floorInlay);

    // Subtle overhead studio lightbar reflection strip (adds architectural realism at top of frame)
    const softboxBar = new THREE.Mesh(
        new THREE.PlaneGeometry(5.6, 0.14),
        new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.22,
        })
    );
    softboxBar.rotation.x = Math.PI / 2;
    softboxBar.position.set(0, 3.05, 2.6);
    scene.add(softboxBar);

    // =========================================================================
    // 2. Shared Precision Geometries & Brushed Aluminum Frame Material
    // =========================================================================
    const cardWidth = 2.26;
    const cardHeight = 2.94;
    const cardAspect = cardWidth / cardHeight;
    const cornerRadius = 0.14;

    const sharedCardGeo = new THREE.PlaneGeometry(cardWidth, cardHeight, 12, 12);
    const sharedReflGeo = new THREE.PlaneGeometry(cardWidth * 0.96, 1.75, 1, 1);
    const sharedShadowGeo = new THREE.PlaneGeometry(cardWidth * 1.42, 1.45);

    // True beveled rounded-corner gallery frame matching photo radius seamlessly
    const sharedFrameGeo = createRoundedFrameGeometry(
        cardWidth + 0.09,
        cardHeight + 0.09,
        0.065,
        cornerRadius + 0.03
    );

    const brushedMetalTex = createBrushedMetalTexture();
    const sharedFrameMat = new THREE.MeshPhysicalMaterial({
        color: 0x1a1a1d,
        roughnessMap: brushedMetalTex,
        metalness: 0.9,
        roughness: 0.28,
        clearcoat: 0.7,
        clearcoatRoughness: 0.18,
    });

    // Shared soft elliptical contact shadow under every floating garment frame
    const contactShadowTex = createRadialGlowTexture(
        192,
        "rgba(0,0,0,0.82)",
        "rgba(0,0,0,0.36)",
        "rgba(0,0,0,0)"
    );
    const sharedShadowMat = new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.9,
    });

    // =========================================================================
    // 3. Dynamic Carousel Showroom Builders
    // =========================================================================
    const carouselGroup = new THREE.Group();
    scene.add(carouselGroup);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin("anonymous");
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    let categories = [...FALLBACK_CATEGORIES];
    let cardEntries = [];
    let activeIndex = 0;
    let targetAngle = 0;
    let currentAngle = 0;
    let angularVelocity = 0;
    let hoveredIndex = -1;

    function disposeCards() {
        cardEntries.forEach((entry) => {
            if (entry.texture) entry.texture.dispose();
            if (entry.material) entry.material.dispose();
            if (entry.reflMaterial) entry.reflMaterial.dispose();
            carouselGroup.remove(entry.holder);
        });
        cardEntries = [];
    }

    function buildCarousel(items) {
        disposeCards();
        categories = items && items.length > 0 ? items : [...FALLBACK_CATEGORIES];
        const count = categories.length;
        const radius = count <= 4 ? 3.8 : count <= 6 ? 4.65 : 5.25;

        categories.forEach((cat, idx) => {
            const holder = new THREE.Group();
            const angle = (idx / count) * Math.PI * 2;
            holder.position.set(Math.sin(angle) * radius, 0.04, Math.cos(angle) * radius);

            // Inner pivot allows natural gallery-angle orientation while positioned on ring
            const panelPivot = new THREE.Group();
            holder.add(panelPivot);

            const uniforms = {
                uMap: { value: null },
                uImgAspect: { value: 1.0 },
                uCardAspect: { value: cardAspect },
                uFocus: { value: idx === 0 ? 1.0 : 0.0 },
                uHover: { value: 0.0 },
                uVelocity: { value: 0.0 },
                uAngleNorm: { value: 0.0 },
            };

            const imgSrc = cat.gambar || "assets/images/cat-hoodie.webp";
            const tex = textureLoader.load(
                imgSrc,
                (loaded) => {
                    if (loaded.image && loaded.image.width && loaded.image.height) {
                        const asp = loaded.image.width / loaded.image.height;
                        uniforms.uImgAspect.value = asp;
                        reflUniforms.uImgAspect.value = asp;
                    }
                },
                undefined,
                () => {
                    const fb = textureLoader.load("assets/images/cat-hoodie.webp");
                    fb.colorSpace = THREE.SRGBColorSpace;
                    uniforms.uMap.value = fb;
                    reflUniforms.uMap.value = fb;
                }
            );
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = maxAniso;
            uniforms.uMap.value = tex;

            // Photorealistic Satin-Print / Museum-Glass Card Shader
            const cardMat = new THREE.ShaderMaterial({
                uniforms,
                transparent: true,
                vertexShader: /* glsl */ `
                    uniform float uVelocity;
                    varying vec2 vUv;
                    void main() {
                        vUv = uv;
                        vec3 pos = position;
                        // Subtle physical air-drag flex only while spinning fast
                        float bend = clamp(uVelocity * 0.9, -0.22, 0.22);
                        pos.z += sin(uv.x * 3.14159) * abs(bend) * 0.18;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                    }
                `,
                fragmentShader: /* glsl */ `
                    uniform sampler2D uMap;
                    uniform float uImgAspect;
                    uniform float uCardAspect;
                    uniform float uFocus;
                    uniform float uHover;
                    uniform float uAngleNorm;
                    varying vec2 vUv;

                    vec2 coverUv(vec2 uv, float imgA, float planeA) {
                        vec2 outUv = uv;
                        if (imgA > planeA) {
                            float s = planeA / imgA;
                            outUv.x = uv.x * s + (1.0 - s) * 0.5;
                        } else {
                            float s = imgA / planeA;
                            outUv.y = uv.y * s + (1.0 - s) * 0.5;
                        }
                        return outUv;
                    }

                    float roundedBox(vec2 p, vec2 b, float r) {
                        vec2 q = abs(p) - b + vec2(r);
                        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
                    }

                    void main() {
                        // Aspect-correct rounded corner SDF matching beveled aluminum frame
                        vec2 p = (vUv - 0.5) * vec2(uCardAspect, 1.0);
                        vec2 halfExt = vec2(uCardAspect * 0.492, 0.492);
                        float radius = 0.048;
                        float sdf = roundedBox(p, halfExt, radius);
                        float alpha = 1.0 - smoothstep(-0.003, 0.003, sdf);
                        if (alpha < 0.01) discard;

                        vec2 uvC = coverUv(vUv, uImgAspect, uCardAspect);
                        float zoom = 1.0 - (uFocus * 0.02 + uHover * 0.025);
                        uvC = (uvC - 0.5) * zoom + 0.5;

                        vec3 col = texture2D(uMap, uvC).rgb;

                        // Natural studio spotlight falloff (side cards stay rich, just in softer gallery shadow)
                        float lit = mix(0.46, 1.04, clamp(uFocus + uHover * 0.35, 0.0, 1.0));
                        // Soft top-down gallery softbox gradient
                        float softboxGrad = mix(0.84, 1.05, smoothstep(0.0, 0.92, vUv.y));
                        col *= lit * softboxGrad;

                        // Subtle directional museum-glass sheen shifting naturally with rotation angle
                        float glassBand = exp(-pow((vUv.x * 1.15 + vUv.y * 0.35 - 0.68 - uAngleNorm * 0.45) * 4.5, 2.0));
                        col += vec3(0.95, 0.96, 0.98) * glassBand * (0.045 + uFocus * 0.045 + uHover * 0.05);

                        // Fine anodized silver bezel catchlight along outer edge
                        float edgeCatch = smoothstep(-0.011, -0.002, sdf);
                        col += vec3(0.9, 0.9, 0.92) * edgeCatch * (0.14 + uFocus * 0.22 + uHover * 0.14);

                        gl_FragColor = vec4(col, alpha);
                        #include <tonemapping_fragment>
                        #include <colorspace_fragment>
                    }
                `,
            });

            // Frame ExtrudeGeometry spans z = [-0.0465, +0.0465]; front sits cleanly at +0.052
            const frameMesh = new THREE.Mesh(sharedFrameGeo, sharedFrameMat);
            panelPivot.add(frameMesh);

            const frontMesh = new THREE.Mesh(sharedCardGeo, cardMat);
            frontMesh.position.z = 0.052;
            frontMesh.userData.categoryIndex = idx;
            panelPivot.add(frontMesh);

            // Lightweight Faux Floor Reflection (1 quad, zero extra render pass!)
            const reflUniforms = {
                uMap: { value: tex },
                uImgAspect: { value: 1.0 },
                uCardAspect: { value: cardAspect },
                uFocus: { value: idx === 0 ? 1.0 : 0.0 },
            };
            const reflMat = new THREE.ShaderMaterial({
                uniforms: reflUniforms,
                transparent: true,
                depthWrite: false,
                vertexShader: /* glsl */ `
                    varying vec2 vUv;
                    void main() {
                        vUv = uv;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                    }
                `,
                fragmentShader: /* glsl */ `
                    uniform sampler2D uMap;
                    uniform float uImgAspect;
                    uniform float uCardAspect;
                    uniform float uFocus;
                    varying vec2 vUv;

                    vec2 coverUv(vec2 uv, float imgA, float planeA) {
                        vec2 outUv = uv;
                        if (imgA > planeA) {
                            float s = planeA / imgA;
                            outUv.x = uv.x * s + (1.0 - s) * 0.5;
                        } else {
                            float s = imgA / planeA;
                            outUv.y = uv.y * s + (1.0 - s) * 0.5;
                        }
                        return outUv;
                    }

                    void main() {
                        // Perspective-accurate reflection lying flat on the polished concrete floor:
                        // vUv.y = 1.0 sits right under card base (bottom edge of photo), fading smoothly toward vUv.y = 0.0
                        vec2 flippedUv = vec2(vUv.x, (1.0 - vUv.y) * 0.46);
                        vec2 uvC = coverUv(flippedUv, uImgAspect, uCardAspect);
                        vec3 col = texture2D(uMap, uvC).rgb;

                        float fadeY = pow(smoothstep(0.0, 0.96, vUv.y), 2.3);
                        float fadeX = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
                        float alpha = fadeY * fadeX * mix(0.06, 0.22, uFocus);

                        gl_FragColor = vec4(col * 0.78, alpha);
                        #include <tonemapping_fragment>
                        #include <colorspace_fragment>
                    }
                `,
            });

            // Floor reflection pivot lies flush on concrete floor (y = -1.948 world) & tracks card yaw
            const reflPivot = new THREE.Group();
            reflPivot.position.set(0, -1.988, 0);
            const reflMesh = new THREE.Mesh(sharedReflGeo, reflMat);
            reflMesh.rotation.x = -Math.PI / 2;
            reflMesh.position.set(0, 0, 0.88);
            reflPivot.add(reflMesh);
            holder.add(reflPivot);

            // Grounded soft contact shadow directly on the concrete floor under this card
            const shadowMesh = new THREE.Mesh(sharedShadowGeo, sharedShadowMat);
            shadowMesh.rotation.x = -Math.PI / 2;
            shadowMesh.position.set(0, -1.994, 0);
            holder.add(shadowMesh);

            carouselGroup.add(holder);
            cardEntries.push({
                index: idx,
                holder,
                panelPivot,
                reflPivot,
                frontMesh,
                material: cardMat,
                reflMaterial: reflMat,
                uniforms,
                reflUniforms,
                texture: tex,
                baseAngle: angle,
                radius,
            });
        });

        activeIndex = 0;
        targetAngle = 0;
        currentAngle = 0;
        renderDots();
        syncConsoleUI(0);
    }

    function renderDots() {
        if (!dotsEl) return;
        dotsEl.innerHTML = "";
        categories.forEach((cat, idx) => {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = `runway-dot${idx === activeIndex ? " active" : ""}`;
            dot.setAttribute("aria-label", `Pilih ${cat.judul || "Kategori " + (idx + 1)}`);
            dot.addEventListener("click", () => goToIndex(idx));
            dotsEl.appendChild(dot);
        });
    }

    function syncConsoleUI(index) {
        const count = categories.length;
        if (!count) return;
        const safeIdx = ((index % count) + count) % count;
        activeIndex = safeIdx;
        const cat = categories[safeIdx];

        if (counterEl) {
            counterEl.textContent = `${String(safeIdx + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
        }
        if (titleEl) titleEl.textContent = cat.judul || "Koleksi";
        if (descEl) descEl.textContent = cat.deskripsi || "";
        if (ctaEl) {
            ctaEl.href = /^https?:\/\//i.test(String(cat.link || "").trim())
                ? cat.link.trim()
                : "https://shopee.co.id/01labstudio";
        }

        if (dotsEl) {
            dotsEl.querySelectorAll(".runway-dot").forEach((dot, i) => {
                dot.classList.toggle("active", i === safeIdx);
            });
        }
    }

    function shortestAngleStep(fromAngle, toAngle) {
        let diff = (toAngle - fromAngle) % (Math.PI * 2);
        if (diff > Math.PI) diff -= Math.PI * 2;
        if (diff < -Math.PI) diff += Math.PI * 2;
        return fromAngle + diff;
    }

    function goToIndex(idx) {
        const count = categories.length;
        if (!count) return;
        const normalized = ((idx % count) + count) % count;
        const desired = -(normalized / count) * Math.PI * 2;
        targetAngle = shortestAngleStep(targetAngle, desired);
        syncConsoleUI(normalized);
    }

    function snapToNearest() {
        const count = categories.length;
        if (!count) return;
        const step = (Math.PI * 2) / count;
        const rawIndex = Math.round(-targetAngle / step);
        const normalized = ((rawIndex % count) + count) % count;
        targetAngle = -rawIndex * step;
        syncConsoleUI(normalized);
    }

    if (ctaEl) {
        ctaEl.addEventListener("click", () => {
            if (window.DB && window.DB.trackClick) window.DB.trackClick("shopee");
        });
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goToIndex(activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goToIndex(activeIndex + 1));

    // =========================================================================
    // 4. Drag-to-Rotate (Desktop + Native-Feel Mobile Touch) & Raycaster Picking
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let activePointerId = null;
    let isDragging = false;
    let dragLock = null; // null | "horizontal" | "vertical"
    let dragDistance = 0;
    let startX = 0;
    let startY = 0;
    let prevX = 0;
    let dragPointerType = "mouse";

    function setPointer(clientX, clientY) {
        const rect = renderer.domElement.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pointer.set(
            ((clientX - rect.left) / rect.width) * 2 - 1,
            -((clientY - rect.top) / rect.height) * 2 + 1
        );
    }

    function resetDragState() {
        if (activePointerId !== null && container.hasPointerCapture && container.hasPointerCapture(activePointerId)) {
            try {
                container.releasePointerCapture(activePointerId);
            } catch (_) {
                // Ignore if already released
            }
        }
        activePointerId = null;
        isDragging = false;
        dragLock = null;
    }

    container.addEventListener("pointerdown", (e) => {
        if (activePointerId !== null) return;
        activePointerId = e.pointerId;
        isDragging = true;
        dragLock = e.pointerType === "touch" ? null : "horizontal";
        dragDistance = 0;
        startX = e.clientX;
        startY = e.clientY;
        prevX = e.clientX;
        dragPointerType = e.pointerType || "mouse";
        angularVelocity = 0;
        setPointer(e.clientX, e.clientY);

        if (dragLock === "horizontal" && container.setPointerCapture) {
            try { container.setPointerCapture(e.pointerId); } catch (_) {}
        }
    });

    window.addEventListener("pointermove", (e) => {
        setPointer(e.clientX, e.clientY);
        if (isDragging && e.pointerId === activePointerId) {
            const totalDx = e.clientX - startX;
            const totalDy = e.clientY - startY;

            if (dragLock === null) {
                if (Math.abs(totalDx) < 5 && Math.abs(totalDy) < 5) return;
                if (Math.abs(totalDx) >= Math.abs(totalDy) * 0.8) {
                    dragLock = "horizontal";
                    if (container.setPointerCapture) {
                        try { container.setPointerCapture(e.pointerId); } catch (_) {}
                    }
                } else {
                    dragLock = "vertical";
                    resetDragState();
                    return;
                }
            }

            if (dragLock !== "horizontal") return;

            const dx = e.clientX - prevX;
            prevX = e.clientX;
            dragDistance += Math.abs(dx);
            const sensitivity = dragPointerType === "touch" ? 0.0098 : 0.0054;
            targetAngle += dx * sensitivity;
            angularVelocity = dx * sensitivity;
            return;
        }

        if (e.pointerType === "touch") return;

        const rect = renderer.domElement.getBoundingClientRect();
        const inside =
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom;
        if (!inside) {
            hoveredIndex = -1;
            return;
        }
        raycaster.setFromCamera(pointer, camera);
        const meshes = cardEntries.map((c) => c.frontMesh);
        const hits = raycaster.intersectObjects(meshes, false);
        if (hits.length > 0) {
            hoveredIndex = hits[0].object.userData.categoryIndex;
            container.style.cursor = "pointer";
        } else {
            hoveredIndex = -1;
            container.style.cursor = "grab";
        }
    });

    // Prevent mobile browsers from hijacking horizontal carousel swipes
    container.addEventListener(
        "touchmove",
        (e) => {
            if (isDragging && dragLock === "horizontal") {
                e.preventDefault();
            }
        },
        { passive: false }
    );

    window.addEventListener("pointerup", (e) => {
        if (!isDragging || e.pointerId !== activePointerId) return;
        const wasLockedHoriz = dragLock === "horizontal";
        const netSwipeX = e.clientX - startX;
        const moved = dragDistance;
        const wasTouch = dragPointerType === "touch";
        resetDragState();

        if (moved < 10) {
            setPointer(e.clientX, e.clientY);
            raycaster.setFromCamera(pointer, camera);
            const meshes = cardEntries.map((c) => c.frontMesh);
            const hits = raycaster.intersectObjects(meshes, false);
            if (hits.length > 0) {
                const hitIdx = hits[0].object.userData.categoryIndex;
                if (hitIdx === activeIndex) {
                    const cat = categories[activeIndex];
                    if (cat && cat.link && /^https?:\/\//i.test(cat.link)) {
                        if (window.DB && window.DB.trackClick) window.DB.trackClick("shopee");
                        window.open(cat.link, "_blank", "noopener,noreferrer");
                    }
                } else {
                    goToIndex(hitIdx);
                }
            }
        } else if (wasLockedHoriz) {
            const flickBoost = wasTouch ? 6.5 : 4.2;
            const prevIdx = activeIndex;
            targetAngle += angularVelocity * flickBoost;
            snapToNearest();
            // Even on a short crisp thumb flick (> 34px), advance 1 card smoothly
            if (wasTouch && activeIndex === prevIdx && Math.abs(netSwipeX) > 34) {
                goToIndex(prevIdx + (netSwipeX < 0 ? 1 : -1));
            }
        }
    });

    window.addEventListener("pointercancel", (e) => {
        if (!isDragging || e.pointerId !== activePointerId) return;
        resetDragState();
        snapToNearest();
    });

    window.addEventListener("01lab:categoriesLoaded", (e) => {
        const list = e.detail;
        if (Array.isArray(list) && list.length > 0) {
            buildCarousel(list);
        }
    });

    buildCarousel(
        Array.isArray(window.__01LAB_CATEGORIES__) && window.__01LAB_CATEGORIES__.length > 0
            ? window.__01LAB_CATEGORIES__
            : FALLBACK_CATEGORIES
    );

    function updateSize() {
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        camera.position.z = w < 640 ? 11.4 : 10.6;
    }

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    // Pause WebGL loop automatically whenever section is offscreen
    let isStageVisible = true;
    const visibilityObserver = new IntersectionObserver(
        (entries) => {
            isStageVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    // =========================================================================
    // 5. Main Render Loop (THREE.Timer + renderer.setAnimationLoop)
    // =========================================================================
    const timer = new THREE.Timer();
    timer.connect(document);

    function animate() {
        timer.update();
        if (!isStageVisible || container.clientWidth === 0) return;

        const dt = Math.min(timer.getDelta(), 0.05);
        const elapsed = timer.getElapsed();

        const prevAngle = currentAngle;
        currentAngle = THREE.MathUtils.lerp(currentAngle, targetAngle, 1 - Math.exp(-9.5 * dt));
        const frameVel = (currentAngle - prevAngle) / Math.max(dt, 0.001);

        carouselGroup.rotation.y = currentAngle;

        cardEntries.forEach((entry) => {
            // Compute world angle in [-PI, PI] relative to camera front (+Z)
            let worldAngle = (entry.baseAngle + currentAngle) % (Math.PI * 2);
            if (worldAngle > Math.PI) worldAngle -= Math.PI * 2;
            if (worldAngle < -Math.PI) worldAngle += Math.PI * 2;

            const facing = Math.cos(worldAngle);
            const focus = THREE.MathUtils.smoothstep(facing, 0.55, 0.995);
            const isHovered = entry.index === hoveredIndex ? 1.0 : 0.0;

            // Orient each card so flanking left/right cards angle gracefully (~24°) toward viewer
            // instead of turning edge-on like thin sticks!
            const desiredWorldYaw = -Math.sin(worldAngle) * 0.42;
            entry.panelPivot.rotation.y = desiredWorldYaw - currentAngle;
            if (entry.reflPivot) {
                entry.reflPivot.rotation.y = entry.panelPivot.rotation.y;
            }

            entry.uniforms.uFocus.value = THREE.MathUtils.lerp(
                entry.uniforms.uFocus.value,
                focus,
                1 - Math.exp(-8.5 * dt)
            );
            entry.uniforms.uHover.value = THREE.MathUtils.lerp(
                entry.uniforms.uHover.value,
                isHovered,
                1 - Math.exp(-10 * dt)
            );
            entry.uniforms.uVelocity.value = THREE.MathUtils.lerp(
                entry.uniforms.uVelocity.value,
                frameVel * 0.12,
                1 - Math.exp(-10 * dt)
            );
            entry.uniforms.uAngleNorm.value = Math.sin(worldAngle);
            entry.reflUniforms.uFocus.value = entry.uniforms.uFocus.value;

            const targetScale = 0.88 + focus * 0.14 + isHovered * 0.028;
            entry.panelPivot.scale.setScalar(
                THREE.MathUtils.lerp(entry.panelPivot.scale.x, targetScale, 1 - Math.exp(-8 * dt))
            );

            // Subtle museum hover breath (stays naturally close to concrete floor & contact shadow)
            const targetY = 0.06 + focus * 0.08 + isHovered * 0.06 + Math.sin(elapsed * 1.15 + entry.index) * 0.022;
            entry.panelPivot.position.y = THREE.MathUtils.lerp(
                entry.panelPivot.position.y,
                targetY,
                1 - Math.exp(-8 * dt)
            );
        });

        renderer.render(scene, camera);
    }

    renderer.setAnimationLoop(animate);
}

/**
 * Helper: Precision beveled rounded-rectangle ExtrudeGeometry centered at origin
 */
function createRoundedFrameGeometry(w, h, depth, r) {
    const shape = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    shape.moveTo(x + r, y);
    shape.lineTo(x + w - r, y);
    shape.quadraticCurveTo(x + w, y, x + w, y + r);
    shape.lineTo(x + w, y + h - r);
    shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    shape.lineTo(x + r, y + h);
    shape.quadraticCurveTo(x, y + h, x, y + h - r);
    shape.lineTo(x, y + r);
    shape.quadraticCurveTo(x, y, x + r, y);

    const geo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.014,
        bevelSegments: 3,
    });
    geo.center();
    return geo;
}

/**
 * Helper: Procedural Micro-Grained Dark Polished Concrete Floor Textures (512px, zero network cost)
 */
function createPolishedConcreteTextures() {
    const size = 512;
    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cCtx = colorCanvas.getContext("2d");

    const roughCanvas = document.createElement("canvas");
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rCtx = roughCanvas.getContext("2d");

    cCtx.fillStyle = "#121214";
    cCtx.fillRect(0, 0, size, size);

    rCtx.fillStyle = "#6e6e6e";
    rCtx.fillRect(0, 0, size, size);

    // Subtle organic architectural concrete mottling
    for (let i = 0; i < 240; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const rad = 18 + Math.random() * 68;
        const shade = 14 + Math.floor(Math.random() * 14);
        const cg = cCtx.createRadialGradient(x, y, 0, x, y, rad);
        cg.addColorStop(0, `rgba(${shade},${shade},${shade + 1},0.16)`);
        cg.addColorStop(1, "rgba(0,0,0,0)");
        cCtx.fillStyle = cg;
        cCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

        const rVal = 72 + Math.floor(Math.random() * 75);
        const rg = rCtx.createRadialGradient(x, y, 0, x, y, rad);
        rg.addColorStop(0, `rgba(${rVal},${rVal},${rVal},0.22)`);
        rg.addColorStop(1, "rgba(110,110,110,0)");
        rCtx.fillStyle = rg;
        rCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }

    // Fine mineral speckle grain
    for (let i = 0; i < 2800; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const v = 12 + Math.floor(Math.random() * 26);
        cCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
        cCtx.fillRect(x, y, 1.5, 1.5);
    }

    const colorMap = new THREE.CanvasTexture(colorCanvas);
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.wrapS = THREE.RepeatWrapping;
    colorMap.wrapT = THREE.RepeatWrapping;
    colorMap.repeat.set(4, 4);

    const roughnessMap = new THREE.CanvasTexture(roughCanvas);
    roughnessMap.wrapS = THREE.RepeatWrapping;
    roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.repeat.set(4, 4);

    return { colorMap, roughnessMap };
}

/**
 * Helper: Procedural Brushed Anodized Metal Roughness Texture (256px)
 */
function createBrushedMetalTexture() {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#5a5a5a";
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y++) {
        const v = 72 + Math.floor(Math.random() * 55);
        ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
        ctx.fillRect(0, y, size, 1);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

/**
 * Helper: Soft Radial Gradient Texture (for gallery spotlight pool & contact shadows)
 */
function createRadialGlowTexture(size, innerColor, midColor, outerColor) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.5, midColor);
    grad.addColorStop(1, outerColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
}
