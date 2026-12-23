/* ==========================================================================
   FROSTED-SPIRIT 3D COMPANION CONTROLLER (Three.js + GLTFLoader)
   - True YXZ atan2 look-at computed relative to the companion's OWN live
     screen coordinates (zero 40° offset, zero axis mirroring on scroll!)
   - Tight soft clamping so extreme left/right cursor never over-rotates
   - Smooth crossfade in after first paint for fast mobile load speed
   - Independent organic blinking on Left eye / Right eye GLB nodes
   ========================================================================== */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MODEL_URL = '../assets/models/frosted-spirit.glb';

const SECTION_TIPS = {
    fa: {
        hero: 'سلام! با اسکرول همراهت میام.',
        work: 'روی هر عکس بزن تا تمام‌صفحه باز شه.',
        spotlight: 'پوستا هنوز آفلاینه؛ فقط تصویرش اینجاست.',
        ai: 'این ابزارها کارهای تکراری رو خودکار می‌کنن.',
        services: 'تمرکز اصلی: سرعت، زیبایی و فروش.',
        process: '۴ قدم شفاف تا تحویل پروژه.',
        experience: 'بیش از ۳ سال تجربه طراحی و وب.',
        faq: 'سوالی مونده؟ همین‌جا جوابت هست.',
        contact: 'بزن بریم پروژه بعدی رو بسازیم.'
    },
    en: {
        hero: 'Hi! Scroll and I’ll follow along.',
        work: 'Tap any preview to open full-page view.',
        spotlight: 'Poosta is offline — image preview only.',
        ai: 'Tools built to automate repetitive work.',
        services: 'Built for clarity, speed, and mobile UX.',
        process: 'Four clear steps to launch.',
        experience: '3+ years across web & visual design.',
        faq: 'Quick answers before we start.',
        contact: 'Ready when you are.'
    }
};

const MAX_YAW = 0.48;   // ~27.5° natural left/right turn limit
const MAX_PITCH = 0.30; // ~17° natural up/down tilt limit

export class FrostedSpiritCompanion {
    constructor({ canvasId, layerId, hotspotId, bubbleId, getLang }) {
        this.canvas = document.getElementById(canvasId);
        this.layer = document.getElementById(layerId);
        this.hotspot = document.getElementById(hotspotId);
        this.bubble = document.getElementById(bubbleId);
        this.getLang = getLang || (() => 'fa');

        this.activeSection = document.body.getAttribute('data-active-section') || 'hero';
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Raw viewport pixel coordinates of the pointer (NOT normalized to center!)
        this.pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5, lastMoveAt: 0 };
        this.scrollVel = 0;
        this.lastScrollY = window.scrollY;
        this.bounce = 0;
        this.bounceVel = 0;
        this.bubbleTimer = null;

        // Eye blink state
        this.blinkTimer = 2.4;
        this.blinkProgress = 0;
        this.isBlinking = false;
        this.doubleBlink = false;

        this.current = { x: window.innerWidth * 0.5, y: 185, size: 175, yaw: 0, pitch: 0, roll: 0 };
        this.targetPos = { x: window.innerWidth * 0.5, y: 185, size: 175, roll: 0 };

        this.leftEye = null;
        this.rightEye = null;
        this.leftEyeBaseScale = null;
        this.rightEyeBaseScale = null;
        this.modelRoot = null;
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

        const hemi = new THREE.HemisphereLight(0xf3fbff, 0x0e5a52, 1.15);
        this.scene.add(hemi);

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
        keyLight.position.set(4, 5, 7);
        this.scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x4fb4ff, 1.05);
        rimLight.position.set(-5, -2, 3);
        this.scene.add(rimLight);

        // Rig uses YXZ Euler order: yaw around vertical Y first, THEN local pitch around X
        this.rig = new THREE.Group();
        this.rig.rotation.order = 'YXZ';
        this.scene.add(this.rig);

        // Subtle frosted halo ring behind the spirit
        const ringGeo = new THREE.TorusGeometry(0.96, 0.02, 14, 56);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0x1f78ca,
            transparent: true,
            opacity: 0.26
        });
        this.haloMesh = new THREE.Mesh(ringGeo, ringMat);
        this.haloMesh.position.set(0, -0.02, -0.45);
        this.rig.add(this.haloMesh);

        // Orbiting teal satellite pearl
        const dotGeo = new THREE.SphereGeometry(0.065, 14, 14);
        const dotMat = new THREE.MeshStandardMaterial({
            color: 0x0e5a52,
            roughness: 0.25,
            metalness: 0.1,
            emissive: 0x0e5a52,
            emissiveIntensity: 0.22
        });
        this.satellite = new THREE.Mesh(dotGeo, dotMat);
        this.rig.add(this.satellite);

        this.loadModel();
        this.bindEvents();
        this.updateTargetPose();
        this.snapToTarget();
        this.loop();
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
                            mat.envMapIntensity = 1.25;
                            if (mat.emissiveIntensity !== undefined) {
                                mat.emissiveIntensity = Math.min(mat.emissiveIntensity, 0.92);
                            }
                            if (mat.transmission !== undefined) {
                                mat.transmission = 0.22;
                            }
                        }
                        if (mat.name && mat.name.includes('Slate')) {
                            mat.roughness = 0.22;
                            mat.metalness = 0.15;
                        }
                    }
                });

                this.modelRoot = root;
                this.rig.add(root);
                this.isReady = true;
                this.layer.classList.add('is-ready');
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
        window.addEventListener('resize', () => this.onResize(), { passive: true });
        window.addEventListener('scroll', () => this.onScroll(), { passive: true });

        document.addEventListener('visibilitychange', () => {
            this.isHidden = document.hidden;
            if (!document.hidden && !this.rafId) {
                this.clock.getDelta();
                this.loop();
            }
        });

        // Track actual pointer coordinates (mouse & touch drag) in screen pixels
        window.addEventListener('pointermove', (e) => {
            this.pointer.x = e.clientX;
            this.pointer.y = e.clientY;
            this.pointer.lastMoveAt = performance.now();
        }, { passive: true });

        window.addEventListener('pointerdown', (e) => {
            this.pointer.x = e.clientX;
            this.pointer.y = e.clientY;
            this.pointer.lastMoveAt = performance.now();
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
        this.updateTargetPose();
    }

    onScroll() {
        const y = window.scrollY;
        const dy = y - this.lastScrollY;
        this.lastScrollY = y;
        this.scrollVel = Math.max(-0.9, Math.min(0.9, dy * 0.018));
        this.updateTargetPose();
    }

    setActiveSection(sectionKey) {
        if (this.activeSection === sectionKey) return;
        this.activeSection = sectionKey;
        this.bounceVel = sectionKey === 'contact' ? 0.14 : 0.08;
        this.triggerBlink(sectionKey === 'contact');
        this.updateTargetPose();
    }

    onTap() {
        this.bounceVel = 0.22;
        this.triggerBlink(true);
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

    /* Computes safe-zone screen coordinates (x, y, size, subtle roll) per section.
       Look-at yaw/pitch is computed dynamically EVERY frame relative to (current.x, current.y)! */
    updateTargetPose() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const isDesktop = w >= 768;
        const isRtl = document.body.classList.contains('rtl');

        const safeSideX = isDesktop
            ? (isRtl ? w * 0.075 : w * 0.925)
            : (isRtl ? 42 : w - 42);

        const oppSideX = isDesktop
            ? (isRtl ? w * 0.925 : w * 0.075)
            : (isRtl ? w - 42 : 42);

        const heroStage = document.getElementById('hero-spirit-stage');
        const contactStage = document.getElementById('contact-spirit-stage');

        let x = safeSideX;
        let y = isDesktop ? h * 0.44 : 114;
        let size = isDesktop ? 128 : 72;
        let roll = 0;

        switch (this.activeSection) {
            case 'hero': {
                if (heroStage) {
                    const rect = heroStage.getBoundingClientRect();
                    if (rect.bottom > 80) {
                        x = rect.left + rect.width * 0.5;
                        y = Math.max(118, Math.min(h * 0.58, rect.top + rect.height * 0.48));
                        size = isDesktop ? Math.min(258, rect.height * 0.72) : Math.min(182, rect.height * 0.8);
                    }
                }
                break;
            }
            case 'work':
                x = safeSideX;
                y = isDesktop ? h * 0.42 : 102;
                size = isDesktop ? 126 : 62;
                break;
            case 'spotlight':
                x = safeSideX;
                y = isDesktop ? h * 0.46 : 114;
                size = isDesktop ? 136 : 66;
                roll = isRtl ? 0.05 : -0.05;
                break;
            case 'ai':
                x = isDesktop ? oppSideX : safeSideX;
                y = isDesktop ? h * 0.40 : 102;
                size = isDesktop ? 122 : 62;
                break;
            case 'services':
                x = safeSideX;
                y = isDesktop ? h * 0.45 : 104;
                size = isDesktop ? 126 : 62;
                break;
            case 'process': {
                const proc = document.getElementById('process');
                let t = 0.5;
                if (proc) {
                    const r = proc.getBoundingClientRect();
                    t = Math.max(0, Math.min(1, (-r.top + h * 0.35) / Math.max(1, r.height)));
                }
                x = safeSideX;
                y = isDesktop ? h * (0.28 + t * 0.36) : 110 + t * 50;
                size = isDesktop ? 122 : 68;
                break;
            }
            case 'experience':
                x = safeSideX;
                y = isDesktop ? h * 0.46 : 110;
                size = isDesktop ? 114 : 68;
                break;
            case 'faq':
                x = safeSideX;
                y = isDesktop ? h * 0.44 : 112;
                size = isDesktop ? 122 : 70;
                roll = isRtl ? 0.11 : -0.11; // Curious head tilt while listening
                break;
            case 'contact': {
                if (contactStage) {
                    const rect = contactStage.getBoundingClientRect();
                    if (rect.top < h && rect.bottom > 0) {
                        x = rect.left + rect.width * 0.5;
                        y = Math.max(115, Math.min(h - 140, rect.top + rect.height * 0.5));
                        size = isDesktop ? Math.min(220, rect.height * 0.78) : Math.min(148, rect.height * 0.85);
                    }
                }
                break;
            }
        }

        this.targetPos = { x, y, size, roll };
    }

    /* Computes exact yaw/pitch from the companion's OWN current position to either:
       1) The live mouse/pointer coordinates (if active within last 4 seconds), OR
       2) The active section's content focal point (on idle or touch scroll). */
    computeLookTarget() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const now = performance.now();
        const isPointerRecent = this.pointer.lastMoveAt > 0 && (now - this.pointer.lastMoveAt < 4000);

        let lookX, lookY;
        if (isPointerRecent) {
            lookX = this.pointer.x;
            lookY = this.pointer.y;
        } else {
            // Default gentle gaze toward the reading column of the active section
            const isRtl = document.body.classList.contains('rtl');
            if (this.activeSection === 'hero' || this.activeSection === 'contact') {
                // Slightly straight ahead toward the visitor
                lookX = this.current.x;
                lookY = this.current.y + 40;
            } else {
                // Look toward the content center next to the docked companion
                lookX = isRtl ? w * 0.58 : w * 0.42;
                lookY = this.current.y + 95;
            }
        }

        // Exact vector from companion's LIVE screen center to look target
        const dx = lookX - this.current.x;
        const dy = lookY - this.current.y;

        // Virtual depth scales smoothly with viewport so extreme corners stay soft & natural
        const zDist = Math.max(460, Math.min(w, h) * 0.92);

        // Three.js right-handed +Z-front YXZ convention:
        //   +dx (right)  => +yaw (turn right toward +X)
        //   +dy (down)   => +pitch (tilt down toward -Y)
        const rawYaw = Math.atan2(dx, zDist);
        const rawPitch = Math.atan2(dy, Math.hypot(dx, zDist));

        // Soft tanh-like clamping so it never snaps hard or over-rotates past cheek profile
        const yaw = MAX_YAW * Math.tanh(rawYaw / MAX_YAW);
        const pitch = MAX_PITCH * Math.tanh(rawPitch / MAX_PITCH);
        return { yaw, pitch };
    }

    snapToTarget() {
        this.current.x = this.targetPos.x;
        this.current.y = this.targetPos.y;
        this.current.size = this.targetPos.size;
        this.current.roll = this.targetPos.roll;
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

        if (this.activeSection === 'hero' || this.activeSection === 'contact' || this.activeSection === 'process') {
            this.updateTargetPose();
        }

        // Smooth position interpolation
        const kPos = this.reducedMotion ? 0.35 : 1 - Math.pow(0.001, dt);
        this.current.x += (this.targetPos.x - this.current.x) * kPos;
        this.current.y += (this.targetPos.y - this.current.y) * kPos;
        this.current.size += (this.targetPos.size - this.current.size) * kPos;
        this.current.roll += (this.targetPos.roll - this.current.roll) * kPos;

        // Snappier rotation tracking so cursor gaze feels crisp and accurate
        const { yaw: targetYaw, pitch: targetPitch } = this.computeLookTarget();
        const kLook = this.reducedMotion ? 0.4 : 1 - Math.pow(0.00018, dt);
        this.current.yaw += (targetYaw - this.current.yaw) * kLook;
        this.current.pitch += (targetPitch - this.current.pitch) * kLook;

        this.scrollVel *= Math.pow(0.04, dt);

        this.bounceVel -= this.bounce * 95 * dt;
        this.bounceVel *= Math.pow(0.05, dt);
        this.bounce += this.bounceVel;

        const { x, y, vH } = this.screenToWorld(this.current.x, this.current.y);
        const floatY = this.reducedMotion ? 0 : Math.sin(t * 2.0) * 0.075;
        const unitScale = (this.current.size / window.innerHeight) * (vH / 1.55);

        this.rig.position.set(x, y + (floatY + this.bounce) * unitScale, 0);
        this.rig.scale.setScalar(Math.max(0.01, unitScale));

        // Clean YXZ rotation: zero mirroring, zero twist, exact look-at angle!
        this.rig.rotation.order = 'YXZ';
        this.rig.rotation.set(
            this.current.pitch + this.scrollVel * 0.12,
            this.current.yaw,
            this.current.roll + (this.reducedMotion ? 0 : Math.sin(t * 1.1) * 0.025)
        );

        if (this.haloMesh) {
            this.haloMesh.rotation.z = t * 0.25;
            this.haloMesh.rotation.x = Math.sin(t * 0.55) * 0.14;
        }
        if (this.satellite && !this.reducedMotion) {
            const ang = t * 0.9;
            this.satellite.position.set(Math.cos(ang) * 0.96, Math.sin(ang * 1.15) * 0.34, Math.sin(ang) * 0.72);
        }

        if (!this.reducedMotion) {
            this.updateBlink(dt);
        }

        if (this.hotspot) {
            const hitSize = Math.max(64, Math.min(180, this.current.size));
            this.hotspot.style.left = `${this.current.x}px`;
            this.hotspot.style.top = `${this.current.y}px`;
            this.hotspot.style.width = `${hitSize}px`;
            this.hotspot.style.height = `${hitSize}px`;
        }

        this.renderer.render(this.scene, this.camera);
    }

    updateBlink(dt) {
        if (!this.leftEye || !this.rightEye) return;
        if (!this.isBlinking) {
            this.blinkTimer -= dt;
            if (this.blinkTimer <= 0) {
                this.triggerBlink(Math.random() < 0.2);
                this.blinkTimer = 2.8 + Math.random() * 2.8;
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
