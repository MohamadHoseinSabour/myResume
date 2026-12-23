/* ==========================================================================
   FROSTED-SPIRIT 3D COMPANION CONTROLLER (Three.js + GLTFLoader)
   Loads ../assets/models/frosted-spirit.glb (0.69 MB) and choreographs it
   across every section on mobile scroll, looking at the active content,
   blinking both eyes independently, and reacting to touch & velocity.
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

export class FrostedSpiritCompanion {
    constructor({ canvasId, layerId, hotspotId, bubbleId, getLang }) {
        this.canvas = document.getElementById(canvasId);
        this.layer = document.getElementById(layerId);
        this.hotspot = document.getElementById(hotspotId);
        this.bubble = document.getElementById(bubbleId);
        this.getLang = getLang || (() => 'fa');

        this.activeSection = 'hero';
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.pointer = { x: 0, y: 0, active: false };
        this.scrollVel = 0;
        this.lastScrollY = window.scrollY;
        this.bounce = 0;
        this.bounceVel = 0;
        this.spinBoost = 0;
        this.bubbleTimer = null;

        // Eye blink state
        this.blinkTimer = 2.4;
        this.blinkProgress = 0;
        this.isBlinking = false;
        this.doubleBlink = false;

        // Smoothly interpolated transform targets in screen pixels / scale
        this.current = { x: window.innerWidth * 0.5, y: 190, size: 170, yaw: 0, pitch: 0, roll: 0 };
        this.target = { x: window.innerWidth * 0.5, y: 190, size: 170, yaw: 0, pitch: 0, roll: 0 };

        this.leftEye = null;
        this.rightEye = null;
        this.leftEyeBaseScale = null;
        this.rightEyeBaseScale = null;
        this.modelRoot = null;
        this.haloMesh = null;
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
        } catch (err) {
            this.enableFallback();
            return;
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        this.renderer.setPixelRatio(dpr);
        this.renderer.setSize(window.innerWidth, window.innerHeight, false);
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.08;

        this.scene = new THREE.Scene();

        // Orthographic-like perspective camera mapped cleanly to viewport pixels
        this.fov = 34;
        this.camera = new THREE.PerspectiveCamera(this.fov, window.innerWidth / window.innerHeight, 0.1, 100);
        this.camera.position.set(0, 0, 10);

        // Luminous studio lighting matching the light alabaster/teal environment
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        this.scene.environment = this.envTex;
        pmrem.dispose();

        const hemi = new THREE.HemisphereLight(0xf3fbff, 0x0e5a52, 1.15);
        this.scene.add(hemi);

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
        keyLight.position.set(4, 5, 7);
        this.scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x4fb4ff, 1.1);
        rimLight.position.set(-5, -2, 3);
        this.scene.add(rimLight);

        // Container moved around the viewport to follow scroll choreography
        this.rig = new THREE.Group();
        this.scene.add(this.rig);

        // Subtle floating frosted halo ring behind the spirit
        const ringGeo = new THREE.TorusGeometry(0.96, 0.02, 16, 64);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0x1f78ca,
            transparent: true,
            opacity: 0.28
        });
        this.haloMesh = new THREE.Mesh(ringGeo, ringMat);
        this.haloMesh.position.set(0, -0.02, -0.45);
        this.rig.add(this.haloMesh);

        // Soft satellite pearl orbiting the spirit
        const dotGeo = new THREE.SphereGeometry(0.065, 16, 16);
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
        this.updateTargetPose(true);
        this.snapToTarget();
        this.loop();
    }

    loadModel() {
        const loader = new GLTFLoader();
        loader.load(
            MODEL_URL,
            (gltf) => {
                const root = gltf.scene;

                // Center & normalize model so bounding sphere fits cleanly inside unit rig
                const box = new THREE.Box3().setFromObject(root);
                const center = box.getCenter(new THREE.Vector3());
                const size = box.getSize(new THREE.Vector3());
                const maxDim = Math.max(size.x, size.y, size.z) || 1;
                const normScale = 1.48 / maxDim;

                root.position.sub(center).multiplyScalar(normScale);
                root.scale.setScalar(normScale);

                // Tune materials subtly for crisp frost readability on light background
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
                            // Keep luminous ice blue vivid on pale alabaster bg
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
                this.updateTargetPose(true);
                this.snapToTarget();
            },
            undefined,
            () => {
                this.enableFallback();
            }
        );
    }

    enableFallback() {
        this.layer.classList.add('is-fallback');
        this.isReady = false;
        this.updateFallbackPosition();
    }

    updateFallbackPosition() {
        const fb = document.getElementById('spirit-fallback');
        if (!fb) return;
        const isRtl = document.body.classList.contains('rtl');
        fb.style.left = isRtl ? '16px' : 'auto';
        fb.style.right = isRtl ? 'auto' : '16px';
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

        window.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'mouse') {
                this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
                this.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
                this.pointer.active = true;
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
        this.updateTargetPose(false);
    }

    onScroll() {
        const y = window.scrollY;
        const dy = y - this.lastScrollY;
        this.lastScrollY = y;
        this.scrollVel = Math.max(-1.4, Math.min(1.4, dy * 0.032));
        this.updateTargetPose(false);
    }

    setActiveSection(sectionKey) {
        if (this.activeSection === sectionKey) return;
        this.activeSection = sectionKey;
        if (sectionKey === 'services' || sectionKey === 'contact') {
            this.spinBoost = sectionKey === 'services' ? Math.PI * 2 : 0.4;
        }
        this.triggerBlink(sectionKey === 'contact');
        this.updateTargetPose(false);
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

    /* Computes safe-zone viewport coordinates for each section so the companion
       feels alive and follows the user without blocking readable mobile text. */
    updateTargetPose() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const isDesktop = w >= 768;
        const isRtl = document.body.classList.contains('rtl');
        const safeSideX = isDesktop
            ? (isRtl ? w * 0.07 : w * 0.93)
            : (isRtl ? 42 : w - 42);

        const oppSideX = isDesktop
            ? (isRtl ? w * 0.93 : w * 0.07)
            : (isRtl ? w - 42 : 42);

        const heroStage = document.getElementById('hero-spirit-stage');
        const contactStage = document.getElementById('contact-spirit-stage');

        // Default docked pose
        let x = safeSideX;
        let y = isDesktop ? h * 0.42 : 112;
        let size = isDesktop ? 132 : 74;
        let yaw = isRtl ? 0.38 : -0.38;
        let pitch = 0.14;
        let roll = isRtl ? -0.06 : 0.06;

        switch (this.activeSection) {
            case 'hero': {
                if (heroStage) {
                    const rect = heroStage.getBoundingClientRect();
                    if (rect.bottom > 80) {
                        x = rect.left + rect.width * 0.5;
                        y = Math.max(120, Math.min(h * 0.6, rect.top + rect.height * 0.48));
                        size = isDesktop ? Math.min(255, rect.height * 0.72) : Math.min(182, rect.height * 0.8);
                        yaw = 0;
                        pitch = 0.04;
                        roll = 0;
                    }
                }
                break;
            }
            case 'work': {
                x = safeSideX;
                y = isDesktop ? h * 0.42 : 114;
                size = isDesktop ? 128 : 74;
                yaw = isRtl ? 0.46 : -0.46;
                pitch = 0.24; // Looking down toward cards
                roll = isRtl ? -0.05 : 0.05;
                break;
            }
            case 'spotlight': {
                x = safeSideX;
                y = isDesktop ? h * 0.46 : 126;
                size = isDesktop ? 142 : 78;
                yaw = isRtl ? 0.5 : -0.5;
                pitch = 0.08;
                roll = isRtl ? 0.08 : -0.08;
                break;
            }
            case 'ai': {
                x = isDesktop ? oppSideX : safeSideX;
                y = isDesktop ? h * 0.38 : 112;
                size = isDesktop ? 124 : 72;
                yaw = isDesktop ? (isRtl ? -0.44 : 0.44) : (isRtl ? 0.42 : -0.42);
                pitch = 0.16;
                roll = 0.04;
                break;
            }
            case 'services': {
                x = safeSideX;
                y = isDesktop ? h * 0.46 : 116;
                size = isDesktop ? 132 : 72;
                yaw = isRtl ? 0.35 : -0.35;
                pitch = 0.06;
                roll = 0;
                break;
            }
            case 'process': {
                // Ride smoothly down alongside the 4 steps
                const proc = document.getElementById('process');
                let t = 0.5;
                if (proc) {
                    const r = proc.getBoundingClientRect();
                    t = Math.max(0, Math.min(1, (-r.top + h * 0.35) / Math.max(1, r.height)));
                }
                x = safeSideX;
                y = isDesktop ? h * (0.28 + t * 0.36) : 110 + t * 54;
                size = isDesktop ? 126 : 70;
                yaw = isRtl ? 0.4 : -0.4;
                pitch = 0.12 + t * 0.15;
                roll = isRtl ? -0.05 : 0.05;
                break;
            }
            case 'experience': {
                x = safeSideX;
                y = isDesktop ? h * 0.48 : 110;
                size = isDesktop ? 116 : 68;
                yaw = isRtl ? 0.32 : -0.32;
                pitch = 0.18;
                roll = 0;
                break;
            }
            case 'faq': {
                x = safeSideX;
                y = isDesktop ? h * 0.44 : 112;
                size = isDesktop ? 124 : 72;
                yaw = isRtl ? 0.38 : -0.38;
                pitch = -0.04;
                roll = isRtl ? 0.16 : -0.16; // Curious listening tilt
                break;
            }
            case 'contact': {
                if (contactStage) {
                    const rect = contactStage.getBoundingClientRect();
                    if (rect.top < h && rect.bottom > 0) {
                        x = rect.left + rect.width * 0.5;
                        y = Math.max(115, Math.min(h - 140, rect.top + rect.height * 0.5));
                        size = isDesktop ? Math.min(220, rect.height * 0.78) : Math.min(148, rect.height * 0.85);
                        yaw = 0;
                        pitch = -0.04;
                        roll = 0;
                    }
                }
                break;
            }
        }

        // Scroll-sync on hero/contact while leaving section partially visible
        this.target = { x, y, size, yaw, pitch, roll };
    }

    snapToTarget() {
        this.current = { ...this.target };
    }

    screenToWorld(px, py) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const vH = 2 * Math.tan(THREE.MathUtils.degToRad(this.fov * 0.5)) * this.camera.position.z;
        const vW = vH * (w / h);
        const x = (px / w - 0.5) * vW;
        const y = (0.5 - py / h) * vH;
        return { x, y, vH };
    }

    loop() {
        if (this.isHidden) {
            this.rafId = null;
            return;
        }
        this.rafId = requestAnimationFrame(() => this.loop());

        const dt = Math.min(this.clock.getDelta(), 0.05);
        const t = this.clock.elapsedTime;

        // Continuously keep hero/contact stage glued to DOM during scroll
        if (this.activeSection === 'hero' || this.activeSection === 'contact' || this.activeSection === 'process') {
            this.updateTargetPose();
        }

        // Smooth interpolation
        const k = this.reducedMotion ? 0.35 : 1 - Math.pow(0.0018, dt);
        this.current.x += (this.target.x - this.current.x) * k;
        this.current.y += (this.target.y - this.current.y) * k;
        this.current.size += (this.target.size - this.current.size) * k;
        this.current.yaw += (this.target.yaw - this.current.yaw) * k;
        this.current.pitch += (this.target.pitch - this.current.pitch) * k;
        this.current.roll += (this.target.roll - this.current.roll) * k;

        // Scroll velocity decay
        this.scrollVel *= Math.pow(0.06, dt);

        // Bounce spring on tap
        this.bounceVel -= this.bounce * 95 * dt;
        this.bounceVel *= Math.pow(0.05, dt);
        this.bounce += this.bounceVel;

        // Spin boost decay on section change
        this.spinBoost *= Math.pow(0.04, dt);

        // Apply world transform to rig
        const { x, y, vH } = this.screenToWorld(this.current.x, this.current.y);
        const floatY = this.reducedMotion ? 0 : Math.sin(t * 2.1) * 0.09;
        const unitScale = (this.current.size / window.innerHeight) * (vH / 1.55);

        this.rig.position.set(x, y + (floatY + this.bounce) * unitScale, 0);
        this.rig.scale.setScalar(Math.max(0.01, unitScale));

        const pointerYaw = this.pointer.active ? this.pointer.x * 0.24 : 0;
        const pointerPitch = this.pointer.active ? this.pointer.y * 0.16 : 0;
        const idleYaw = this.reducedMotion ? 0 : Math.sin(t * 0.85) * 0.08;

        this.rig.rotation.set(
            this.current.pitch + pointerPitch + this.scrollVel * 0.22,
            this.current.yaw + pointerYaw + idleYaw + this.spinBoost,
            this.current.roll + (this.reducedMotion ? 0 : Math.sin(t * 1.15) * 0.03)
        );

        // Animate halo & orbiting teal satellite
        if (this.haloMesh) {
            this.haloMesh.rotation.z = t * 0.28;
            this.haloMesh.rotation.x = Math.sin(t * 0.6) * 0.18;
        }
        if (this.satellite && !this.reducedMotion) {
            const ang = t * 0.95;
            this.satellite.position.set(Math.cos(ang) * 0.96, Math.sin(ang * 1.2) * 0.38, Math.sin(ang) * 0.72);
        }

        // Independent organic blinking of Left eye / Right eye nodes
        if (!this.reducedMotion) {
            this.updateBlink(dt);
        }

        // Keep interactive hotspot aligned with rendered companion
        if (this.hotspot) {
            const hitSize = Math.max(66, Math.min(180, this.current.size));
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
