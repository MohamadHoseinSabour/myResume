/* ==========================================================================
   FROSTED-SPIRIT 3D COMPANION CONTROLLER (v4 — Zero-Wobble Monotonic Ease)
   - Pure monotonic exponential smoothing (mathematically zero overshoot/shake)
   - Touch pointer filtering: mobile scroll swipes NEVER hijack 3D gaze
   - Deadzone locking once settled so docked icon sits rock-solid still
   - Ignores mobile URL-bar height-only resize jitter
   - Alternating smooth S-curve waypoints across sections (no mid-section snap)
   ========================================================================== */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MODEL_URL = '../assets/models/frosted-spirit.glb';

const SECTION_TIPS = {
    fa: {
        hero: 'سلام! اسکرول کن تا باهم بگردیم.',
        work: 'روی هر پروژه بزن تا نمای کاملش باز شه.',
        spotlight: 'پوستا قالب اختصاصی از صفره؛ فعلاً آفلاینه.',
        featured: 'یکی از ده‌ها پروژه بین‌المللی امسال!',
        ai: 'ابزارهای هوشمند برای حذف کارهای تکراری.',
        services: 'تمرکز ما: رشد کسب‌وکار با فناوری واقعی.',
        process: '۴ قدم ساده و شفاف تا تحویل.',
        experience: 'ترکیب مهندسی برق، وب و نرم‌افزار.',
        faq: 'جواب سوال‌های رایج اینجاست.',
        contact: 'بیا پروژه بعدی رو با هم بسازیم.'
    },
    en: {
        hero: 'Hi! Scroll and I’ll travel with you.',
        work: 'Tap any project for a full-page preview.',
        spotlight: 'Poosta is custom-coded from scratch (offline).',
        featured: 'Just one highlight among many global projects.',
        ai: 'Smart tools built to cut manual work.',
        services: 'Helping businesses grow with real tech.',
        process: 'Four clear steps from brief to delivery.',
        experience: 'Electrical engineering, web, and software.',
        faq: 'Quick answers before we start.',
        contact: 'Let’s build your next project.'
    }
};

const MAX_YAW_DESKTOP = 0.44;   // ~25°
const MAX_PITCH_DESKTOP = 0.26; // ~15°
const MAX_YAW_MOBILE = 0.58;    // ~33° (clearly readable on small phone screens!)
const MAX_PITCH_MOBILE = 0.36;  // ~20.5°

/* Pure monotonic exponential approach — NEVER overshoots, oscillates, or shakes */
function approach(current, target, rate, dt, epsilon = 0.0005) {
    const diff = target - current;
    if (Math.abs(diff) <= epsilon) return target;
    return current + diff * (1 - Math.exp(-rate * dt));
}

export class FrostedSpiritCompanion {
    constructor({ canvasId, layerId, hotspotId, bubbleId, getLang }) {
        this.canvas = document.getElementById(canvasId);
        this.layer = document.getElementById(layerId);
        this.hotspot = document.getElementById(hotspotId);
        this.bubble = document.getElementById(bubbleId);
        this.getLang = getLang || (() => 'fa');

        this.activeSection = document.body.getAttribute('data-active-section') || 'hero';
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Track scroll distance from last touch so scroll swipes relax gaze gracefully
        this.gazeScrollAnchor = window.scrollY;
        this.mousePointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5, lastMoveAt: 0 };
        this.smoothMouse = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };

        this.current = { x: window.innerWidth * 0.5, y: 170, size: 170, yaw: 0, pitch: 0, roll: 0 };
        this.targetPos = { x: window.innerWidth * 0.5, y: 170, size: 170, roll: 0 };

        this.lastWidth = window.innerWidth;
        this.lastHeight = window.innerHeight;
        this.sectionMetrics = {};
        this.scrollY = window.scrollY;
        this.smoothScrollY = window.scrollY;

        // Tap-only smooth non-jumping hop offset (safe on rapid multi-taps!)
        this.hopOffset = 0;
        this.hopTarget = 0;
        this.hopTimer = null;
        this.touchStart = null;
        this.bubbleTimer = null;

        // Eye blink state
        this.blinkTimer = 2.6;
        this.blinkProgress = 0;
        this.isBlinking = false;
        this.doubleBlink = false;

        this.leftEye = null;
        this.rightEye = null;
        this.leftEyeBaseScale = null;
        this.rightEyeBaseScale = null;
        this.haloMesh = null;
        this.satellite = null;
        this.isReady = false;
        this.isHidden = false;
        this.rafId = null;
        this.clock = new THREE.Clock();

        this.init();
    }

    init() {
        if (!this.canvas || !this.layer) return;

        try {
            this.renderer = new THREE.WebGLRenderer({
                canvas: this.canvas,
                alpha: true,
                antialias: true,
                powerPreference: 'high-performance'
            });
        } catch {
            this.enableFallback();
            return;
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        this.renderer.setPixelRatio(dpr);
        this.renderer.setSize(window.innerWidth, window.innerHeight, false);
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.08;

        this.scene = new THREE.Scene();

        this.fov = 34;
        this.camera = new THREE.PerspectiveCamera(this.fov, window.innerWidth / window.innerHeight, 0.1, 100);
        this.camera.position.set(0, 0, 10);

        const pmrem = new THREE.PMREMGenerator(this.renderer);
        this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        this.scene.environment = this.envTex;
        pmrem.dispose();

        const hemi = new THREE.HemisphereLight(0xf6fbff, 0x1360b2, 1.2);
        this.scene.add(hemi);

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
        keyLight.position.set(4, 5, 7);
        this.scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x4db5ff, 1.25);
        rimLight.position.set(-5, -1, 3);
        this.scene.add(rimLight);

        this.rig = new THREE.Group();
        this.rig.rotation.order = 'YXZ';
        this.scene.add(this.rig);

        const ringGeo = new THREE.TorusGeometry(0.96, 0.019, 14, 60);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0x1d94fa,
            transparent: true,
            opacity: 0.28
        });
        this.haloMesh = new THREE.Mesh(ringGeo, ringMat);
        this.haloMesh.position.set(0, -0.02, -0.45);
        this.rig.add(this.haloMesh);

        const dotGeo = new THREE.SphereGeometry(0.064, 14, 14);
        const dotMat = new THREE.MeshStandardMaterial({
            color: 0x1360b2,
            roughness: 0.2,
            metalness: 0.15,
            emissive: 0x1d94fa,
            emissiveIntensity: 0.35
        });
        this.satellite = new THREE.Mesh(dotGeo, dotMat);
        this.rig.add(this.satellite);

        this.measureSections();
        this.loadModel();
        this.bindEvents();
        this.updateTargetPose();
        this.snapToTarget();
        this.loop();
    }

    measureSections() {
        const ids = ['hero', 'work', 'spotlight-pousta', 'featured-global', 'ai-builds', 'services', 'process', 'experience', 'faq', 'contact'];
        const scrollTop = window.scrollY;
        const m = {};
        for (const id of ids) {
            const el = document.getElementById(id);
            if (!el) continue;
            const r = el.getBoundingClientRect();
            m[id] = { top: r.top + scrollTop, height: r.height };
        }
        const heroStage = document.getElementById('hero-spirit-stage');
        if (heroStage) {
            const r = heroStage.getBoundingClientRect();
            m._heroStage = { left: r.left, width: r.width, top: r.top + scrollTop, height: r.height };
        }
        const contactStage = document.getElementById('contact-spirit-stage');
        if (contactStage) {
            const r = contactStage.getBoundingClientRect();
            m._contactStage = { left: r.left, width: r.width, top: r.top + scrollTop, height: r.height };
        }
        this.sectionMetrics = m;
    }

    loadModel() {
        const loader = new GLTFLoader();
        loader.load(
            MODEL_URL,
            (gltf) => {
                const root = gltf.scene;
                const box = new THREE.Box3().setFromObject(root);
                const center = box.getCenter(new THREE.Vector3());
                const size = box.getSize(new THREE.Vector3());
                const maxDim = Math.max(size.x, size.y, size.z) || 1;
                const normScale = 1.48 / maxDim;

                root.position.sub(center).multiplyScalar(normScale);
                root.scale.setScalar(normScale);

                root.traverse((obj) => {
                    if (obj.name === 'Left eye') {
                        this.leftEye = obj;
                        this.leftEyeBaseScale = obj.scale.clone();
                    } else if (obj.name === 'Right eye') {
                        this.rightEye = obj;
                        this.rightEyeBaseScale = obj.scale.clone();
                    }
                    if (obj.isMesh && obj.material) {
                        const mat = obj.material;
                        if (mat.name && mat.name.includes('Frost')) {
                            mat.envMapIntensity = 1.28;
                            if (mat.emissiveIntensity !== undefined) {
                                mat.emissiveIntensity = Math.min(mat.emissiveIntensity, 0.96);
                            }
                            if (mat.transmission !== undefined) {
                                mat.transmission = 0.24;
                            }
                        }
                        if (mat.name && mat.name.includes('Slate')) {
                            mat.roughness = 0.2;
                            mat.metalness = 0.16;
                        }
                    }
                });

                this.rig.add(root);
                this.isReady = true;
                this.layer.classList.add('is-ready');
                this.measureSections();
                this.updateTargetPose();
                this.snapToTarget();
            },
            undefined,
            () => this.enableFallback()
        );
    }

    enableFallback() {
        this.layer.classList.add('is-fallback');
        this.isReady = false;
    }

    bindEvents() {
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                const nw = window.innerWidth;
                const nh = window.innerHeight;
                // Ignore mobile browser URL-bar height-only changes that cause scroll jitter!
                if (Math.abs(nw - this.lastWidth) <= 2 && Math.abs(nh - this.lastHeight) < 140) {
                    return;
                }
                this.lastWidth = nw;
                this.lastHeight = nh;
                this.onResize();
            }, 120);
        }, { passive: true });

        window.addEventListener('scroll', () => {
            this.scrollY = window.scrollY;
            // Only relax touch-gaze once user genuinely scrolls away (> 36px)
            if (this.mousePointer.source === 'touch' && Math.abs(this.scrollY - this.gazeScrollAnchor) > 36) {
                this.mousePointer.lastMoveAt = 0;
            }
        }, { passive: true });

        document.addEventListener('visibilitychange', () => {
            this.isHidden = document.hidden;
            if (!document.hidden && !this.rafId) {
                this.clock.getDelta();
                this.loop();
            }
        });

        // Mouse tracks smoothly on hover; touch tracks immediately on tap/touch-and-hold!
        const setGaze = (x, y, source) => {
            this.mousePointer.x = x;
            this.mousePointer.y = y;
            this.mousePointer.source = source;
            this.mousePointer.lastMoveAt = performance.now();
            this.gazeScrollAnchor = window.scrollY;
        };

        window.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'mouse') {
                setGaze(e.clientX, e.clientY, 'mouse');
            }
        }, { passive: true });

        window.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'touch' || e.pointerType === 'pen') {
                setGaze(e.clientX, e.clientY, 'touch');
            }
        }, { passive: true });

        // Extra fallback for older iOS Safari / in-app WebViews
        window.addEventListener('touchstart', (e) => {
            const t = e.touches && e.touches[0];
            if (t) setGaze(t.clientX, t.clientY, 'touch');
        }, { passive: true });

        window.addEventListener('touchmove', (e) => {
            // Follow finger live if the page itself isn't scrolling away
            if (Math.abs(window.scrollY - this.gazeScrollAnchor) < 12) {
                const t = e.touches && e.touches[0];
                if (t) setGaze(t.clientX, t.clientY, 'touch');
            }
        }, { passive: true });

        this.canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            this.enableFallback();
        });

        if (this.hotspot) {
            this.hotspot.addEventListener('click', () => this.onTap());
        }
    }

    onResize() {
        if (!this.renderer) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);
        this.measureSections();
        this.updateTargetPose();
    }

    setActiveSection(sectionKey) {
        if (this.activeSection === sectionKey) return;
        this.activeSection = sectionKey;
        this.triggerBlink(sectionKey === 'contact' || sectionKey === 'featured');
        this.updateTargetPose();
    }

    onTap() {
        // Smooth additive nudge — never resets mid-air so rapid multi-taps stay silky!
        this.hopTarget = Math.min(0.24, this.hopTarget + 0.14);
        clearTimeout(this.hopTimer);
        this.hopTimer = setTimeout(() => {
            this.hopTarget = 0;
        }, 160);
        // Only start blink if not already mid-blink (prevents harsh snap on rapid multi-taps)
        if (!this.isBlinking) {
            this.triggerBlink(true);
        }
        const lang = this.getLang();
        const tips = SECTION_TIPS[lang] || SECTION_TIPS.fa;
        const msg = tips[this.activeSection] || tips.hero;
        if (this.bubble) {
            this.bubble.textContent = msg;
            this.bubble.classList.add('is-open');
            clearTimeout(this.bubbleTimer);
            this.bubbleTimer = setTimeout(() => {
                this.bubble.classList.remove('is-open');
            }, 2600);
        }
    }

    triggerBlink(double = false) {
        this.isBlinking = true;
        this.blinkProgress = 0;
        this.doubleBlink = double;
    }

    /* Stable alternating S-curve choreography:
       Zero mid-section lane flipping, safe margins matching header padding. */
    updateTargetPose() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const isDesktop = w >= 768;
        const isRtl = document.body.classList.contains('rtl');

        const leftLaneX = isDesktop ? Math.max(76, w * 0.065) : 40;
        const rightLaneX = isDesktop ? Math.min(w - 76, w * 0.935) : w - 40;
        const startLane = isRtl ? rightLaneX : leftLaneX;
        const endLane = isRtl ? leftLaneX : rightLaneX;

        let x = endLane;
        let y = isDesktop ? h * 0.44 : 112;
        let size = isDesktop ? 130 : 62;
        let roll = 0;

        switch (this.activeSection) {
            case 'hero': {
                const st = this.sectionMetrics._heroStage;
                if (st) {
                    const topInView = st.top - this.smoothScrollY;
                    if (topInView + st.height > 70) {
                        x = st.left + st.width * 0.5;
                        y = Math.max(122, Math.min(h * 0.56, topInView + st.height * 0.48));
                        size = isDesktop ? Math.min(266, st.height * 0.74) : Math.min(176, st.height * 0.8);
                    }
                }
                break;
            }
            case 'work':
                x = endLane;
                y = isDesktop ? h * 0.40 : 110;
                size = isDesktop ? 130 : 60;
                roll = isRtl ? -0.035 : 0.035;
                break;
            case 'spotlight':
                x = startLane;
                y = isDesktop ? h * 0.46 : 112;
                size = isDesktop ? 138 : 62;
                roll = isRtl ? 0.04 : -0.04;
                break;
            case 'featured':
                x = endLane;
                y = isDesktop ? h * 0.25 : 110;
                size = isDesktop ? 116 : 60;
                roll = isRtl ? -0.035 : 0.035;
                break;
            case 'ai':
                x = startLane;
                y = isDesktop ? h * 0.42 : 110;
                size = isDesktop ? 124 : 60;
                roll = isRtl ? 0.03 : -0.03;
                break;
            case 'services':
                x = endLane;
                y = isDesktop ? h * 0.45 : 112;
                size = isDesktop ? 126 : 60;
                break;
            case 'process': {
                const pm = this.sectionMetrics.process;
                let t = 0.5;
                if (pm) {
                    const topInView = pm.top - this.smoothScrollY;
                    t = Math.max(0, Math.min(1, (-topInView + h * 0.34) / Math.max(1, pm.height)));
                }
                // Smooth gentle diagonal ride without sudden left/right snapping
                x = isDesktop ? (endLane + (startLane - endLane) * t) : startLane;
                y = isDesktop ? h * (0.28 + t * 0.38) : 112 + t * 28;
                size = isDesktop ? 124 : 58;
                roll = (t - 0.5) * (isRtl ? 0.06 : -0.06);
                break;
            }
            case 'experience':
                x = startLane;
                y = isDesktop ? h * 0.44 : 110;
                size = isDesktop ? 118 : 58;
                break;
            case 'faq':
                x = endLane;
                y = isDesktop ? h * 0.42 : 112;
                size = isDesktop ? 124 : 60;
                roll = isRtl ? 0.09 : -0.09;
                break;
            case 'contact': {
                const ct = this.sectionMetrics._contactStage;
                if (ct) {
                    const topInView = ct.top - this.smoothScrollY;
                    if (topInView < h && topInView + ct.height > 0) {
                        x = ct.left + ct.width * 0.5;
                        y = Math.max(122, Math.min(h - 150, topInView + ct.height * 0.5));
                        size = isDesktop ? Math.min(220, ct.height * 0.78) : Math.min(144, ct.height * 0.85);
                    }
                }
                break;
            }
        }

        this.targetPos = { x, y, size, roll };
    }

    computeLookTarget() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const now = performance.now();
        const hasMouse = this.mousePointer.lastMoveAt > 0 && (now - this.mousePointer.lastMoveAt < 5000);

        let lookX, lookY;
        if (hasMouse) {
            lookX = this.smoothMouse.x;
            lookY = this.smoothMouse.y;
        } else if (this.activeSection === 'hero' || this.activeSection === 'contact') {
            lookX = this.current.x;
            lookY = this.current.y + 24;
        } else {
            // Calm reading-column gaze on mobile & idle desktop (zero twitch!)
            lookX = w * 0.5;
            lookY = this.current.y + 85;
        }

        const dx = lookX - this.current.x;
        const dy = lookY - this.current.y;
        const isMobile = w < 768;
        // Shorter virtual depth & slightly wider limits on phones so touch gaze reads unmistakably!
        const zDist = isMobile
            ? Math.max(200, w * 0.62)
            : Math.max(500, Math.min(w, h) * 0.98);
        const maxYaw = isMobile ? MAX_YAW_MOBILE : MAX_YAW_DESKTOP;
        const maxPitch = isMobile ? MAX_PITCH_MOBILE : MAX_PITCH_DESKTOP;

        const rawYaw = Math.atan2(dx, zDist);
        const rawPitch = Math.atan2(dy, Math.hypot(dx, zDist));

        return {
            yaw: maxYaw * Math.tanh(rawYaw / maxYaw),
            pitch: maxPitch * Math.tanh(rawPitch / maxPitch)
        };
    }

    snapToTarget() {
        this.current.x = this.targetPos.x;
        this.current.y = this.targetPos.y;
        this.current.size = this.targetPos.size;
        this.current.roll = this.targetPos.roll;
        this.smoothScrollY = window.scrollY;
    }

    screenToWorld(px, py) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const vH = 2 * Math.tan(THREE.MathUtils.degToRad(this.fov * 0.5)) * this.camera.position.z;
        const vW = vH * (w / h);
        return {
            x: (px / w - 0.5) * vW,
            y: (0.5 - py / h) * vH,
            vH
        };
    }

    loop() {
        if (this.isHidden) {
            this.rafId = null;
            return;
        }
        this.rafId = requestAnimationFrame(() => this.loop());

        const dt = Math.min(this.clock.getDelta(), 0.05);
        const t = this.clock.elapsedTime;

        // Monotonic smoothing — zero overshoot, zero ringing, zero wobble!
        this.smoothScrollY = approach(this.smoothScrollY, this.scrollY, 9.5, dt, 0.25);
        this.smoothMouse.x = approach(this.smoothMouse.x, this.mousePointer.x, 8.5, dt, 0.4);
        this.smoothMouse.y = approach(this.smoothMouse.y, this.mousePointer.y, 8.5, dt, 0.4);

        if (this.activeSection === 'hero' || this.activeSection === 'contact' || this.activeSection === 'process') {
            this.updateTargetPose();
        }

        const posRate = this.reducedMotion ? 16 : 6.2;
        const sizeRate = this.reducedMotion ? 16 : 6.5;
        const lookRate = this.reducedMotion ? 16 : 7.0;

        this.current.x = approach(this.current.x, this.targetPos.x, posRate, dt, 0.35);
        this.current.y = approach(this.current.y, this.targetPos.y, posRate, dt, 0.35);
        this.current.size = approach(this.current.size, this.targetPos.size, sizeRate, dt, 0.25);
        this.current.roll = approach(this.current.roll, this.targetPos.roll, 5.5, dt, 0.001);

        const { yaw: targetYaw, pitch: targetPitch } = this.computeLookTarget();
        this.current.yaw = approach(this.current.yaw, targetYaw, lookRate, dt, 0.001);
        this.current.pitch = approach(this.current.pitch, targetPitch, lookRate, dt, 0.001);

        // Monotonic smooth hop — silky even during rapid consecutive taps
        this.hopOffset = approach(this.hopOffset, this.hopTarget, this.hopTarget > this.hopOffset ? 11 : 6.5, dt, 0.001);

        const { x, y, vH } = this.screenToWorld(this.current.x, this.current.y);
        const floatY = this.reducedMotion ? 0 : Math.sin(t * 1.45) * 0.042;
        const unitScale = (this.current.size / window.innerHeight) * (vH / 1.55);

        this.rig.position.set(x, y + (floatY + this.hopOffset) * unitScale, 0);
        this.rig.scale.setScalar(Math.max(0.01, unitScale));

        this.rig.rotation.order = 'YXZ';
        this.rig.rotation.set(
            this.current.pitch,
            this.current.yaw,
            this.current.roll + (this.reducedMotion ? 0 : Math.sin(t * 0.85) * 0.014)
        );

        if (this.haloMesh) {
            this.haloMesh.rotation.z = t * 0.2;
            this.haloMesh.rotation.x = Math.sin(t * 0.45) * 0.1;
        }
        if (this.satellite && !this.reducedMotion) {
            const ang = t * 0.82;
            this.satellite.position.set(Math.cos(ang) * 0.96, Math.sin(ang * 1.1) * 0.3, Math.sin(ang) * 0.72);
        }

        if (!this.reducedMotion) {
            this.updateBlink(dt);
        }

        if (this.hotspot) {
            const hitSize = Math.max(58, Math.min(180, this.current.size));
            this.hotspot.style.left = `${Math.round(this.current.x)}px`;
            this.hotspot.style.top = `${Math.round(this.current.y)}px`;
            this.hotspot.style.width = `${Math.round(hitSize)}px`;
            this.hotspot.style.height = `${Math.round(hitSize)}px`;
        }

        this.renderer.render(this.scene, this.camera);
    }

    updateBlink(dt) {
        if (!this.leftEye || !this.rightEye) return;
        if (!this.isBlinking) {
            this.blinkTimer -= dt;
            if (this.blinkTimer <= 0) {
                this.triggerBlink(Math.random() < 0.2);
                this.blinkTimer = 3.2 + Math.random() * 2.8;
            }
            return;
        }

        this.blinkProgress += dt * 7.2;
        if (this.blinkProgress >= Math.PI) {
            this.leftEye.scale.copy(this.leftEyeBaseScale);
            this.rightEye.scale.copy(this.rightEyeBaseScale);
            if (this.doubleBlink) {
                this.doubleBlink = false;
                this.blinkProgress = 0;
            } else {
                this.isBlinking = false;
            }
            return;
        }

        const closeAmt = 1 - Math.sin(this.blinkProgress) * 0.88;
        this.leftEye.scale.y = this.leftEyeBaseScale.y * closeAmt;
        this.rightEye.scale.y = this.rightEyeBaseScale.y * closeAmt;
    }
}
