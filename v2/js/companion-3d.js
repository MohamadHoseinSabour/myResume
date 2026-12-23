/* ==========================================================================
   FROSTED-SPIRIT 3D COMPANION CONTROLLER (v3 — Zero-Jitter + S-Curve Flow)
   - Critically-damped smoothing eliminates ALL scroll & mouse jitter
   - Alternating S-curve choreography across sections (left/right/center)
     instead of parking repetitively at top-left
   - Cached section offsets (recomputed only on resize, never per-frame DOM thrash)
   - True YXZ atan2 gaze relative to companion's own live screen center
   - Glacier ice-blue material harmony matching Frosted-Spirit.glb
   ========================================================================== */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MODEL_URL = '../assets/models/frosted-spirit.glb';

const SECTION_TIPS = {
    fa: {
        hero: 'سلام! اسکرول کن تا باهم بگردیم.',
        work: 'روی هر پروژه بزن تا نمای کاملش باز شه.',
        spotlight: 'پوستا هنوز آفلاینه؛ فقط تصویرش اینجاست.',
        featured: 'یکی از حساس‌ترین پروژه‌های امسال!',
        ai: 'ابزارهای هوشمند برای حذف کارهای تکراری.',
        services: 'تمرکز روی سرعت، وضوح و نتیجه واقعی.',
        process: '۴ قدم ساده و شفاف تا تحویل.',
        experience: 'ترکیب مهندسی برق، وب و پروژه‌های بین‌المللی.',
        faq: 'جواب سوال‌های رایج اینجاست.',
        contact: 'بیا پروژه بعدی رو با هم بسازیم.'
    },
    en: {
        hero: 'Hi! Scroll and I’ll travel with you.',
        work: 'Tap any project for a full-page preview.',
        spotlight: 'Poosta is offline — image preview only.',
        featured: 'One of this year’s standout engineering fixes.',
        ai: 'Smart tools that cut repetitive manual work.',
        services: 'Focused on speed, clarity, and outcomes.',
        process: 'Four clear steps from brief to delivery.',
        experience: 'Electrical engineering, web, and global freelancing.',
        faq: 'Quick answers before we start.',
        contact: 'Let’s build your next project.'
    }
};

// Natural soft limits so extreme cursor angles never look strained or flipped
const MAX_YAW = 0.44;   // ~25°
const MAX_PITCH = 0.26; // ~15°

/* Smooth critically-damped 1D spring step (frame-rate independent, zero jitter) */
function damp(current, target, smoothTime, dt, state, key) {
    const omega = 2 / Math.max(0.02, smoothTime);
    const x = omega * dt;
    const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    let change = current - target;
    const temp = (state[key] + omega * change) * dt;
    state[key] = (state[key] - omega * temp) * exp;
    return target + (change + temp) * exp;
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

        // Smoothed pointer coordinates (eliminates jitter from sudden mouse flicks)
        this.rawPointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5, lastMoveAt: 0 };
        this.smoothPointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
        this.vel = { x: 0, y: 0, size: 0, yaw: 0, pitch: 0, roll: 0, px: 0, py: 0 };

        // Current & target screen poses
        this.current = { x: window.innerWidth * 0.5, y: 185, size: 175, yaw: 0, pitch: 0, roll: 0 };
        this.targetPos = { x: window.innerWidth * 0.5, y: 185, size: 175, roll: 0 };

        // Cached section document offsets (prevents getBoundingClientRect scroll stutter!)
        this.sectionMetrics = {};
        this.scrollY = window.scrollY;
        this.smoothScrollY = window.scrollY;

        this.bounce = 0;
        this.bounceVel = 0;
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

        // Crisp glacier studio lighting matching blue theme & frosted glass material
        const hemi = new THREE.HemisphereLight(0xf6fbff, 0x1360b2, 1.2);
        this.scene.add(hemi);

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
        keyLight.position.set(4, 5, 7);
        this.scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x4db5ff, 1.25);
        rimLight.position.set(-5, -1, 3);
        this.scene.add(rimLight);

        // YXZ order: clean horizontal yaw first, THEN local vertical pitch
        this.rig = new THREE.Group();
        this.rig.rotation.order = 'YXZ';
        this.scene.add(this.rig);

        // Frosted ice ring
        const ringGeo = new THREE.TorusGeometry(0.96, 0.019, 14, 60);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0x1d94fa,
            transparent: true,
            opacity: 0.28
        });
        this.haloMesh = new THREE.Mesh(ringGeo, ringMat);
        this.haloMesh.position.set(0, -0.02, -0.45);
        this.rig.add(this.haloMesh);

        // Orbiting glacier blue pearl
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
                this.onResize();
                this.measureSections();
            }, 80);
        }, { passive: true });

        // Re-measure when images/accordions change document height
        if ('ResizeObserver' in window) {
            const ro = new ResizeObserver(() => this.measureSections());
            ro.observe(document.body);
        }

        window.addEventListener('scroll', () => {
            this.scrollY = window.scrollY;
        }, { passive: true });

        document.addEventListener('visibilitychange', () => {
            this.isHidden = document.hidden;
            if (!document.hidden && !this.rafId) {
                this.clock.getDelta();
                this.loop();
            }
        });

        // Smooth pointer tracking (zero twitch on sudden flicks)
        window.addEventListener('pointermove', (e) => {
            this.rawPointer.x = e.clientX;
            this.rawPointer.y = e.clientY;
            this.rawPointer.lastMoveAt = performance.now();
        }, { passive: true });

        window.addEventListener('pointerdown', (e) => {
            this.rawPointer.x = e.clientX;
            this.rawPointer.y = e.clientY;
            this.rawPointer.lastMoveAt = performance.now();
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
        this.bounceVel = sectionKey === 'contact' ? 0.12 : 0.06;
        this.triggerBlink(sectionKey === 'contact' || sectionKey === 'featured');
        this.updateTargetPose();
    }

    onTap() {
        this.bounceVel = 0.2;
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

    /* Alternating S-curve choreography: LEFT -> RIGHT -> LEFT -> RIGHT -> CENTER!
       Every coordinate uses smooth cached offsets so scrolling NEVER causes jitter. */
    updateTargetPose() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const isDesktop = w >= 768;
        const isRtl = document.body.classList.contains('rtl');

        const leftLaneX = isDesktop ? Math.max(76, w * 0.065) : 40;
        const rightLaneX = isDesktop ? Math.min(w - 76, w * 0.935) : w - 40;

        // Helper for semantic start/end lane swapping smoothly on RTL/LTR
        const startLane = isRtl ? rightLaneX : leftLaneX;
        const endLane = isRtl ? leftLaneX : rightLaneX;

        let x = endLane;
        let y = isDesktop ? h * 0.44 : 108;
        let size = isDesktop ? 132 : 66;
        let roll = 0;

        switch (this.activeSection) {
            case 'hero': {
                const st = this.sectionMetrics._heroStage;
                if (st) {
                    const topInView = st.top - this.smoothScrollY;
                    if (topInView + st.height > 70) {
                        x = st.left + st.width * 0.5;
                        y = Math.max(122, Math.min(h * 0.56, topInView + st.height * 0.48));
                        size = isDesktop ? Math.min(266, st.height * 0.74) : Math.min(186, st.height * 0.8);
                    }
                }
                break;
            }
            case 'work':
                x = endLane;
                y = isDesktop ? h * 0.42 : 104;
                size = isDesktop ? 132 : 62;
                roll = isRtl ? -0.04 : 0.04;
                break;
            case 'spotlight':
                // Cross diagonally to the opposite side!
                x = startLane;
                y = isDesktop ? h * 0.48 : 106;
                size = isDesktop ? 140 : 64;
                roll = isRtl ? 0.05 : -0.05;
                break;
            case 'featured':
                // Float cleanly in upper open margin beside section header (above card on desktop)
                x = endLane;
                y = isDesktop ? h * 0.24 : 102;
                size = isDesktop ? 116 : 60;
                roll = isRtl ? -0.04 : 0.04;
                break;
            case 'ai':
                x = startLane;
                y = isDesktop ? h * 0.42 : 104;
                size = isDesktop ? 126 : 62;
                roll = isRtl ? 0.03 : -0.03;
                break;
            case 'services':
                x = endLane;
                y = isDesktop ? h * 0.46 : 106;
                size = isDesktop ? 128 : 62;
                break;
            case 'process': {
                // Smooth diagonal S-arc following vertical progress through 4 steps
                const pm = this.sectionMetrics.process;
                let t = 0.5;
                if (pm) {
                    const topInView = pm.top - this.smoothScrollY;
                    t = Math.max(0, Math.min(1, (-topInView + h * 0.32) / Math.max(1, pm.height)));
                }
                const wave = Math.sin(t * Math.PI); // Smooth arc across lane
                x = isDesktop
                    ? (startLane + (endLane - startLane) * wave)
                    : (t < 0.5 ? endLane : startLane);
                y = isDesktop ? h * (0.28 + t * 0.40) : 104 + t * 36;
                size = isDesktop ? 126 : 60;
                roll = (t - 0.5) * (isRtl ? -0.08 : 0.08);
                break;
            }
            case 'experience':
                x = startLane;
                y = isDesktop ? h * 0.46 : 106;
                size = isDesktop ? 120 : 60;
                break;
            case 'faq':
                x = endLane;
                y = isDesktop ? h * 0.44 : 106;
                size = isDesktop ? 126 : 64;
                roll = isRtl ? 0.11 : -0.11; // Curious tilt while listening
                break;
            case 'contact': {
                const ct = this.sectionMetrics._contactStage;
                if (ct) {
                    const topInView = ct.top - this.smoothScrollY;
                    if (topInView < h && topInView + ct.height > 0) {
                        x = ct.left + ct.width * 0.5;
                        y = Math.max(115, Math.min(h - 150, topInView + ct.height * 0.5));
                        size = isDesktop ? Math.min(220, ct.height * 0.78) : Math.min(146, ct.height * 0.85);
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
        const isPointerRecent = this.rawPointer.lastMoveAt > 0 && (now - this.rawPointer.lastMoveAt < 4500);

        let lookX, lookY;
        if (isPointerRecent) {
            lookX = this.smoothPointer.x;
            lookY = this.smoothPointer.y;
        } else if (this.activeSection === 'hero' || this.activeSection === 'contact') {
            lookX = this.current.x;
            lookY = this.current.y + 30;
        } else {
            // Gently gaze toward the reading center of the screen
            lookX = w * 0.5;
            lookY = this.current.y + 80;
        }

        // Exact vector from the companion's OWN live position to look target
        const dx = lookX - this.current.x;
        const dy = lookY - this.current.y;
        const zDist = Math.max(520, Math.min(w, h) * 1.0);

        // Three.js YXZ right-handed +Z-front exact angles
        const rawYaw = Math.atan2(dx, zDist);
        const rawPitch = Math.atan2(dy, Math.hypot(dx, zDist));

        return {
            yaw: MAX_YAW * Math.tanh(rawYaw / MAX_YAW),
            pitch: MAX_PITCH * Math.tanh(rawPitch / MAX_PITCH)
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

        const dt = Math.min(this.clock.getDelta(), 0.04);
        const t = this.clock.elapsedTime;

        // Low-pass filter scrollY so hero/contact/process glides silkily with ZERO bounce/shake
        this.smoothScrollY += (this.scrollY - this.smoothScrollY) * (1 - Math.pow(0.0008, dt));

        // Low-pass filter mouse coordinates so rapid flicks NEVER shake the head
        this.smoothPointer.x = damp(this.smoothPointer.x, this.rawPointer.x, 0.14, dt, this.vel, 'px');
        this.smoothPointer.y = damp(this.smoothPointer.y, this.rawPointer.y, 0.14, dt, this.vel, 'py');

        if (this.activeSection === 'hero' || this.activeSection === 'contact' || this.activeSection === 'process') {
            this.updateTargetPose();
        }

        // Critically-damped spring interpolation (ultra-smooth cinema motion)
        const stPos = this.reducedMotion ? 0.06 : 0.20;
        const stSize = this.reducedMotion ? 0.06 : 0.20;
        const stLook = this.reducedMotion ? 0.05 : 0.16;

        this.current.x = damp(this.current.x, this.targetPos.x, stPos, dt, this.vel, 'x');
        this.current.y = damp(this.current.y, this.targetPos.y, stPos, dt, this.vel, 'y');
        this.current.size = damp(this.current.size, this.targetPos.size, stSize, dt, this.vel, 'size');
        this.current.roll = damp(this.current.roll, this.targetPos.roll, 0.3, dt, this.vel, 'roll');

        const { yaw: targetYaw, pitch: targetPitch } = this.computeLookTarget();
        this.current.yaw = damp(this.current.yaw, targetYaw, stLook, dt, this.vel, 'yaw');
        this.current.pitch = damp(this.current.pitch, targetPitch, stLook, dt, this.vel, 'pitch');

        // Gentle tap hop spring
        this.bounceVel -= this.bounce * 88 * dt;
        this.bounceVel *= Math.pow(0.04, dt);
        this.bounce += this.bounceVel;

        const { x, y, vH } = this.screenToWorld(this.current.x, this.current.y);
        const floatY = this.reducedMotion ? 0 : Math.sin(t * 1.65) * 0.055;
        const unitScale = (this.current.size / window.innerHeight) * (vH / 1.55);

        this.rig.position.set(x, y + (floatY + this.bounce) * unitScale, 0);
        this.rig.scale.setScalar(Math.max(0.01, unitScale));

        // Clean YXZ rotation — NO raw scroll velocity injected into head pitch!
        this.rig.rotation.order = 'YXZ';
        this.rig.rotation.set(
            this.current.pitch,
            this.current.yaw,
            this.current.roll + (this.reducedMotion ? 0 : Math.sin(t * 0.95) * 0.02)
        );

        if (this.haloMesh) {
            this.haloMesh.rotation.z = t * 0.22;
            this.haloMesh.rotation.x = Math.sin(t * 0.5) * 0.12;
        }
        if (this.satellite && !this.reducedMotion) {
            const ang = t * 0.85;
            this.satellite.position.set(Math.cos(ang) * 0.96, Math.sin(ang * 1.1) * 0.32, Math.sin(ang) * 0.72);
        }

        if (!this.reducedMotion) {
            this.updateBlink(dt);
        }

        if (this.hotspot) {
            const hitSize = Math.max(60, Math.min(180, this.current.size));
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
                this.triggerBlink(Math.random() < 0.22);
                this.blinkTimer = 3.0 + Math.random() * 2.8;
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
