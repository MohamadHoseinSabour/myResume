/* ==========================================================================
   FROSTED SPIRIT 3D COMPANION — INTERACTIVE ENGINE
   - Zero-collision safe positioning:
     * Hero: centered inside dedicated [data-spirit-anchor="hero"] stage
     * Wide desktop (>=1300px): outer inline-end gutter rail outside .wrap
     * Tablet/Mobile (<1300px): compact pinned bottom-end corner dock badge
     * Contact (desktop >=768px): dedicated empty farewell stage (never over inputs)
   - Deterministic live scroll sync (zero debounced lane-switch lag)
   - Instant refresh on filter change, language switch, resize, orientation
   - Pauses & hides when any dialog/modal/drawer is open
   - On-demand / visibility-aware RAF + prefers-reduced-motion compliance
   - Lightweight static fallback on WebGL failure / context loss
   ========================================================================== */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MODEL_URL = './assets/models/frosted-spirit.glb';

function approach(current, target, rate, dt, epsilon = 0.0005) {
    const diff = target - current;
    if (Math.abs(diff) <= epsilon) return target;
    return current + diff * (1 - Math.exp(-rate * dt));
}

export class FrostedSpiritCompanion {
    constructor({ canvasId, layerId, hotspotId, dockBgId, fallbackId, bubbleId, getLang, getSection, getTips }) {
        this.canvas = document.getElementById(canvasId);
        this.layer = document.getElementById(layerId);
        this.hotspot = document.getElementById(hotspotId);
        this.dockBg = document.getElementById(dockBgId);
        this.fallbackEl = document.getElementById(fallbackId);
        this.bubble = document.getElementById(bubbleId);
        this.getLang = getLang || (() => 'fa');
        this.getSection = getSection || (() => 'hero');
        this.getTips = getTips || (() => ({}));

        this.heroAnchor = document.querySelector('[data-spirit-anchor="hero"]');
        this.contactAnchor = document.querySelector('[data-spirit-anchor="contact"]');

        this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        this.reducedMotion = this.reducedMotionQuery.matches;

        this.pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45, lastAt: 0, source: 'mouse' };
        this.smoothPointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 };
        this.gazeScrollAnchor = window.scrollY;

        this.current = { x: window.innerWidth * 0.5, y: 180, size: 150, z: 0, yaw: 0, pitch: 0, roll: 0 };
        this.target = { x: window.innerWidth * 0.5, y: 180, size: 150, z: 0, roll: 0, mode: 'hero' };

        this.hopOffset = 0;
        this.hopTarget = 0;
        this.hopTimer = null;
        this.bubbleTimer = null;

        this.blinkTimer = 3.2;
        this.blinkProgress = 0;
        this.isBlinking = false;
        this.leftEye = null;
        this.rightEye = null;
        this.leftEyeBaseScale = null;
        this.rightEyeBaseScale = null;
        this.haloMesh = null;
        this.satellite = null;

        this.isReady = false;
        this.isFallback = false;
        this.isSuppressed = false;
        this.isHidden = document.hidden;
        this.needsRender = true;
        this.rafId = null;
        this.clock = new THREE.Clock();
        this.lastWidth = window.innerWidth;
        this.lastHeight = window.innerHeight;
        this.layoutDirty = true;

        this.init();
    }

    init() {
        if (!this.canvas || !this.layer) return;

        // Detect WebGL capability cleanly before creating renderer
        try {
            this.renderer = new THREE.WebGLRenderer({
                canvas: this.canvas,
                alpha: true,
                antialias: true,
                powerPreference: 'default'
            });
        } catch {
            this.enableFallback();
            this.bindCommonEvents();
            this.refreshLayout(true);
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

        this.scene.add(new THREE.HemisphereLight(0xf6fbff, 0x0f5bb5, 1.25));
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
        keyLight.position.set(4, 5, 7);
        this.scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0x4db5ff, 1.15);
        rimLight.position.set(-5, -1, 3);
        this.scene.add(rimLight);

        this.rig = new THREE.Group();
        this.rig.rotation.order = 'YXZ';
        this.scene.add(this.rig);

        const ringGeo = new THREE.TorusGeometry(0.96, 0.017, 12, 56);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x1d94fa, transparent: true, opacity: 0.26 });
        this.haloMesh = new THREE.Mesh(ringGeo, ringMat);
        this.haloMesh.position.set(0, -0.02, -0.45);
        this.rig.add(this.haloMesh);

        const dotGeo = new THREE.SphereGeometry(0.06, 12, 12);
        const dotMat = new THREE.MeshStandardMaterial({
            color: 0x0f5bb5,
            roughness: 0.22,
            metalness: 0.15,
            emissive: 0x1d94fa,
            emissiveIntensity: 0.3
        });
        this.satellite = new THREE.Mesh(dotGeo, dotMat);
        this.rig.add(this.satellite);

        this.bindCommonEvents();
        this.bindWebGLEvents();
        this.refreshLayout(true);
        this.loadModel();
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
                            if (mat.emissiveIntensity !== undefined) mat.emissiveIntensity = Math.min(mat.emissiveIntensity, 0.94);
                            if (mat.transmission !== undefined) mat.transmission = 0.22;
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
                this.refreshLayout(true);
                this.renderOnce();
                this.wake();
            },
            undefined,
            () => this.enableFallback()
        );
    }

    enableFallback() {
        this.isFallback = true;
        this.isReady = false;
        this.layer.classList.add('is-fallback');
        this.stopLoop();
        this.computeTarget();
        this.snapToTarget();
        this.syncDomElements();
    }

    bindWebGLEvents() {
        this.canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            this.enableFallback();
        });
    }

    bindCommonEvents() {
        const onScroll = () => {
            if (this.pointer.source === 'touch' && Math.abs(window.scrollY - this.gazeScrollAnchor) > 32) {
                this.pointer.lastAt = 0;
            }
            this.layoutDirty = true;
            this.wake();
        };
        window.addEventListener('scroll', onScroll, { passive: true });

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                const nw = window.innerWidth;
                const nh = window.innerHeight;
                // Ignore mobile browser URL-bar minor height shifts
                if (Math.abs(nw - this.lastWidth) <= 2 && Math.abs(nh - this.lastHeight) < 120) {
                    return;
                }
                this.lastWidth = nw;
                this.lastHeight = nh;
                this.onResize();
            }, 90);
        }, { passive: true });

        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.onResize(), 160);
        }, { passive: true });

        document.addEventListener('visibilitychange', () => {
            this.isHidden = document.hidden;
            if (this.isHidden) {
                this.stopLoop();
            } else {
                this.clock.getDelta();
                this.wake();
            }
        });

        if (this.reducedMotionQuery.addEventListener) {
            this.reducedMotionQuery.addEventListener('change', (e) => {
                this.reducedMotion = e.matches;
                this.refreshLayout(this.reducedMotion);
                this.wake();
            });
        }

        const setGaze = (x, y, source) => {
            if (this.isSuppressed) return;
            this.pointer.x = x;
            this.pointer.y = y;
            this.pointer.source = source;
            this.pointer.lastAt = performance.now();
            this.gazeScrollAnchor = window.scrollY;
            this.wake();
        };

        window.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'mouse') setGaze(e.clientX, e.clientY, 'mouse');
        }, { passive: true });

        window.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'touch' || e.pointerType === 'pen') setGaze(e.clientX, e.clientY, 'touch');
        }, { passive: true });

        if (this.hotspot) {
            this.hotspot.addEventListener('click', () => this.onTap());
        }

        // Watch document height changes (filtering, accordions, language switch)
        if ('ResizeObserver' in window) {
            const mainEl = document.querySelector('main');
            if (mainEl) {
                this.ro = new ResizeObserver(() => {
                    this.layoutDirty = true;
                    this.wake();
                });
                this.ro.observe(mainEl);
            }
        }
    }

    onResize() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (this.renderer) {
            this.camera.aspect = w / h;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w, h, false);
        }
        this.refreshLayout(true);
    }

    setSuppressed(flag) {
        const next = Boolean(flag);
        if (this.isSuppressed === next) return;
        this.isSuppressed = next;
        this.layer.classList.toggle('is-suppressed', next);
        this.hotspot?.classList.toggle('is-suppressed', next);
        this.dockBg?.classList.toggle('is-suppressed', next);
        if (next) {
            this.hideBubble();
            this.stopLoop();
        } else {
            this.clock.getDelta();
            this.layoutDirty = true;
            this.wake();
        }
    }

    refreshLayout(immediate = false) {
        this.layoutDirty = true;
        this.computeTarget();
        if (immediate || this.reducedMotion) {
            this.snapToTarget();
            this.syncDomElements();
            if (this.isReady) this.renderOnce();
        }
        this.wake();
    }

    onTap() {
        if (this.isSuppressed) return;
        if (!this.reducedMotion && !this.isFallback) {
            this.hopTarget = Math.min(0.2, this.hopTarget + 0.13);
            clearTimeout(this.hopTimer);
            this.hopTimer = setTimeout(() => {
                this.hopTarget = 0;
                this.wake();
            }, 170);
            if (!this.isBlinking) {
                this.isBlinking = true;
                this.blinkProgress = 0;
            }
            this.wake();
        }

        const tips = this.getTips() || {};
        const lang = this.getLang();
        const section = this.getSection() || 'hero';
        const dict = tips[lang] || tips.fa || {};
        const msg = dict[section] || dict.hero || '';
        if (msg && this.bubble) {
            this.bubble.textContent = msg;
            this.updateBubbleAlignment();
            this.bubble.classList.add('is-open');
            clearTimeout(this.bubbleTimer);
            this.bubbleTimer = setTimeout(() => this.hideBubble(), 2800);
        }
    }

    hideBubble() {
        this.bubble?.classList.remove('is-open');
    }

    updateBubbleAlignment() {
        if (!this.bubble) return;
        const w = window.innerWidth;
        const x = this.current.x;
        this.bubble.classList.remove('align-left', 'align-right');
        if (x < 130) {
            this.bubble.classList.add('align-left');
        } else if (x > w - 130) {
            this.bubble.classList.add('align-right');
        }
    }

    /* Expressive, alive S-curve choreography with scale & depth changes:
       - Hero: large front-and-center inside stage
       - Wide desktop (>=1300px): alternates left/right outer gutters with
         varying size & Z-depth push/pull (larger spotlight on Selected &
         International, pulled back smaller on Skills & Archive, warm farewell
         swoop on Contact!)
       - Mobile/Tablet (<1300px): lively section-driven size pulse, gentle
         alternating corner hops & bob while staying cleanly framed in its
         frosted backing circle. */
    computeTarget() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const isRtl = document.documentElement.dir === 'rtl';
        const sec = this.getSection() || 'hero';
        const wrapMax = 1120;
        const gutterWidth = (w - wrapMax) * 0.5;
        const hasSafeGutter = w >= 1300 && gutterWidth >= 82;

        // 1. Hero dedicated stage
        if (this.heroAnchor) {
            const r = this.heroAnchor.getBoundingClientRect();
            const fullyInHero = r.bottom > 106 && r.top < h - 60;
            if (fullyInHero) {
                const size = w >= 768
                    ? Math.max(150, Math.min(226, Math.min(r.width, r.height) * 0.68))
                    : Math.max(118, Math.min(148, r.height * 0.74));
                this.target = {
                    x: r.left + r.width * 0.5,
                    y: r.top + r.height * 0.46,
                    size,
                    z: 0.2,
                    roll: 0,
                    mode: 'hero'
                };
                return;
            }
        }

        // 2. Contact farewell stage on desktop/tablet (>=768px) — safe inside info col
        if (w >= 768 && this.contactAnchor) {
            const r = this.contactAnchor.getBoundingClientRect();
            if (r.height > 60 && r.top > 76 && r.bottom < h - 10) {
                this.target = {
                    x: r.left + r.width * 0.5,
                    y: r.top + r.height * 0.54,
                    size: Math.min(116, r.height * 0.78),
                    z: 0.25,
                    roll: isRtl ? 0.04 : -0.04,
                    mode: 'contact'
                };
                return;
            }
        }

        // 3. Dynamic alternating S-curve choreography on wide desktop (>=1300px)
        //    Alternates left <-> right, varies size & Z-depth while staying outside .wrap text!
        if (hasSafeGutter) {
            const leftBase = Math.max(46, gutterWidth * 0.5);
            const rightBase = w - leftBase;
            const startLane = isRtl ? rightBase : leftBase;   // Right in RTL, Left in LTR
            const endLane = isRtl ? leftBase : rightBase;     // Left in RTL, Right in LTR

            const docH = Math.max(1, document.documentElement.scrollHeight - h);
            const scrollPct = Math.max(0, Math.min(1, window.scrollY / docH));
            const waveY = Math.sin(scrollPct * Math.PI * 5) * 38;

            const choreo = {
                selected:      { lane: 'end',   y: h * 0.36, size: Math.min(96, gutterWidth - 52), z: 0.22,  roll: 0.07 },
                skills:        { lane: 'start', y: h * 0.30, size: Math.min(60, gutterWidth - 68), z: -0.55, roll: -0.08 },
                experience:    { lane: 'end',   y: h * 0.48, size: Math.min(88, gutterWidth - 56), z: 0.12,  roll: 0.05 },
                international: { lane: 'start', y: h * 0.42, size: Math.min(96, gutterWidth - 50), z: 0.28,  roll: -0.09 },
                archive:       { lane: 'end',   y: h * 0.60, size: Math.min(58, gutterWidth - 70), z: -0.55, roll: 0.04 },
                about:         { lane: 'start', y: h * 0.44, size: Math.min(92, gutterWidth - 54), z: 0.16,  roll: -0.06 },
                services:      { lane: 'end',   y: h * 0.42, size: Math.min(72, gutterWidth - 62), z: -0.22, roll: 0.05 },
                contact:       { lane: 'start', y: h * 0.56, size: Math.min(94, gutterWidth - 52), z: 0.20,  roll: -0.04 }
            };
            const pose = choreo[sec] || choreo.selected;
            const halfHit = (pose.size + 8) * 0.5;
            const rawX = pose.lane === 'start' ? startLane : endLane;
            // Strict gutter clamping so Frosted Spirit & its halo never cover text
            const clampedX = pose.lane === 'start'
                ? (isRtl ? Math.max(w - gutterWidth + halfHit + 8, Math.min(w - halfHit - 4, rawX)) : Math.min(gutterWidth - halfHit - 8, Math.max(halfHit + 4, rawX)))
                : (isRtl ? Math.min(gutterWidth - halfHit - 8, Math.max(halfHit + 4, rawX)) : Math.max(w - gutterWidth + halfHit + 8, Math.min(w - halfHit - 4, rawX)));

            this.target = {
                x: clampedX,
                y: Math.max(116, Math.min(h - 94, pose.y + waveY)),
                size: pose.size,
                z: pose.z,
                roll: isRtl ? pose.roll : -pose.roll,
                mode: 'gutter'
            };
            return;
        }

        // 4. Mobile / Tablet (<1300px) — lively alternating corner peek + size pulse
        //    Larger companion that stacks cleanly ABOVE .back-top-btn whenever it
        //    shares that edge (RTL right / LTR left), never hidden behind the button.
        const mobileScale = {
            selected: 54,
            skills: 48,
            experience: 52,
            international: 56,
            archive: 50,
            about: 54,
            services: 50,
            contact: 56
        };
        const badgeSize = (mobileScale[sec] || 52) + (w >= 640 ? 10 : 0);
        const bgSize = badgeSize + 14;
        const halfBg = bgSize * 0.5;
        const altCorner = (sec === 'skills' || sec === 'international' || sec === 'about');
        const onRight = isRtl ? altCorner : !altCorner;
        const sameSideAsBackTop = isRtl ? onRight : !onRight;
        const padX = Math.max(40, Math.round(halfBg + 12));
        const x = onRight ? (w - padX) : padX;
        // .back-top-btn sits at bottom: 20px, height: 44px (top edge at h - 64).
        // Keep a 14px gap above it when sharing the same side.
        const bottomOffset = sameSideAsBackTop ? (20 + 44 + 14 + halfBg) : (18 + halfBg);
        const y = h - bottomOffset;
        this.target = {
            x,
            y,
            size: badgeSize,
            z: altCorner ? -0.25 : 0.15,
            roll: onRight ? -0.06 : 0.06,
            mode: 'dock'
        };
    }

    computeLookTarget() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const now = performance.now();
        const activePointer = this.pointer.lastAt > 0 && (now - this.pointer.lastAt < 4500);

        let lookX, lookY;
        if (activePointer) {
            lookX = this.smoothPointer.x;
            lookY = this.smoothPointer.y;
        } else {
            // Calm center-forward resting gaze
            lookX = this.target.mode === 'hero' || this.target.mode === 'contact' ? this.current.x : w * 0.5;
            lookY = this.current.y + 18;
        }

        const dx = lookX - this.current.x;
        const dy = lookY - this.current.y;
        const isMobile = w < 768;
        const zDist = isMobile ? Math.max(220, w * 0.65) : Math.max(480, Math.min(w, h) * 0.95);
        const maxYaw = isMobile ? 0.48 : 0.4;
        const maxPitch = isMobile ? 0.28 : 0.22;

        const rawYaw = Math.atan2(dx, zDist);
        const rawPitch = Math.atan2(dy, Math.hypot(dx, zDist));

        return {
            yaw: maxYaw * Math.tanh(rawYaw / maxYaw),
            pitch: maxPitch * Math.tanh(rawPitch / maxPitch)
        };
    }

    snapToTarget() {
        this.current.x = this.target.x;
        this.current.y = this.target.y;
        this.current.size = this.target.size;
        this.current.z = this.target.z || 0;
        this.current.roll = this.target.roll;
        this.current.yaw = 0;
        this.current.pitch = 0;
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

    syncDomElements() {
        const isDock = this.target.mode === 'dock';
        const isGutter = this.target.mode === 'gutter';
        if (this.hotspot) {
            const hitSize = isDock
                ? Math.max(46, Math.round(this.current.size + 14))
                : isGutter
                    ? Math.round(this.current.size + 6)
                    : Math.max(54, Math.min(176, this.current.size));
            this.hotspot.style.left = `${Math.round(this.current.x)}px`;
            this.hotspot.style.top = `${Math.round(this.current.y)}px`;
            this.hotspot.style.width = `${hitSize}px`;
            this.hotspot.style.height = `${hitSize}px`;
            this.updateBubbleAlignment();
        }
        if (this.dockBg) {
            const bgSize = Math.round(this.current.size + 14);
            this.dockBg.style.left = `${Math.round(this.current.x)}px`;
            this.dockBg.style.top = `${Math.round(this.current.y)}px`;
            this.dockBg.style.width = `${bgSize}px`;
            this.dockBg.style.height = `${bgSize}px`;
            this.dockBg.classList.toggle('is-visible', isDock);
        }
        if (this.fallbackEl) {
            const fSize = Math.round(Math.max(36, Math.min(126, this.current.size * 0.85)));
            this.fallbackEl.style.left = `${Math.round(this.current.x)}px`;
            this.fallbackEl.style.top = `${Math.round(this.current.y)}px`;
            this.fallbackEl.style.width = `${fSize}px`;
            this.fallbackEl.style.height = `${fSize}px`;
        }
    }

    wake() {
        if (this.isHidden || this.isSuppressed) return;
        this.needsRender = true;
        if (this.isFallback) {
            this.computeTarget();
            this.snapToTarget();
            this.syncDomElements();
            return;
        }
        if (!this.rafId) {
            this.clock.getDelta();
            this.rafId = requestAnimationFrame(() => this.loop());
        }
    }

    stopLoop() {
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    renderOnce() {
        if (!this.renderer || !this.scene || !this.camera) return;
        const { x, y, vH } = this.screenToWorld(this.current.x, this.current.y);
        const unitScale = (this.current.size / window.innerHeight) * (vH / 1.55);
        this.rig.position.set(x, y, 0);
        this.rig.scale.setScalar(Math.max(0.01, unitScale));
        this.rig.rotation.set(this.current.pitch, this.current.yaw, this.current.roll);
        this.renderer.render(this.scene, this.camera);
    }

    loop() {
        if (this.isHidden || this.isSuppressed || this.isFallback) {
            this.rafId = null;
            return;
        }

        const dt = Math.min(this.clock.getDelta(), 0.05);
        const t = this.clock.elapsedTime;

        if (this.layoutDirty) {
            this.computeTarget();
            this.layoutDirty = false;
        }

        // Snappy, alive monotonic pose tracking — glides briskly between lanes without lingering over text
        const rate = this.reducedMotion ? 24 : (this.target.mode === 'hero' ? 12 : 11.5);
        this.current.x = approach(this.current.x, this.target.x, rate, dt, 0.35);
        this.current.y = approach(this.current.y, this.target.y, rate, dt, 0.35);
        this.current.size = approach(this.current.size, this.target.size, rate, dt, 0.25);
        this.current.z = approach(this.current.z || 0, this.target.z || 0, 8.5, dt, 0.005);
        this.current.roll = approach(this.current.roll, this.target.roll, 8.5, dt, 0.001);

        this.smoothPointer.x = approach(this.smoothPointer.x, this.pointer.x, 9, dt, 0.4);
        this.smoothPointer.y = approach(this.smoothPointer.y, this.pointer.y, 9, dt, 0.4);

        const look = this.computeLookTarget();
        this.current.yaw = approach(this.current.yaw, look.yaw, 8.5, dt, 0.001);
        this.current.pitch = approach(this.current.pitch, look.pitch, 8.5, dt, 0.001);

        this.hopOffset = approach(this.hopOffset, this.hopTarget, this.hopTarget > this.hopOffset ? 12 : 7, dt, 0.001);

        const { x, y, vH } = this.screenToWorld(this.current.x, this.current.y);
        const isDock = this.target.mode === 'dock';
        const floatAmp = this.reducedMotion ? 0 : (isDock ? 0.018 : 0.052);
        const floatY = floatAmp ? Math.sin(t * 1.4) * floatAmp : 0;
        const breathe = (this.reducedMotion || isDock) ? 1 : (1 + Math.sin(t * 1.15) * 0.032);
        const depthFactor = 1 + (this.current.z || 0) * 0.1;
        const unitScale = (this.current.size / window.innerHeight) * (vH / 1.55) * breathe * Math.max(0.82, Math.min(1.12, depthFactor));

        // Keep rig at z=0 so perspective never drifts screen X inward onto content text
        this.rig.position.set(x, y + (floatY + this.hopOffset) * unitScale, 0);
        this.rig.scale.setScalar(Math.max(0.01, unitScale));
        this.rig.rotation.order = 'YXZ';
        this.rig.rotation.set(
            this.current.pitch,
            this.current.yaw,
            this.current.roll + (this.reducedMotion ? 0 : Math.sin(t * 0.85) * 0.022)
        );

        if (this.haloMesh) {
            this.haloMesh.visible = !isDock;
            if (!this.reducedMotion && !isDock) {
                this.haloMesh.rotation.z = t * 0.18;
            }
        }
        if (this.satellite) {
            this.satellite.visible = !isDock;
            if (!this.reducedMotion && !isDock) {
                const ang = t * 0.78;
                this.satellite.position.set(Math.cos(ang) * 0.96, Math.sin(ang * 1.1) * 0.28, Math.sin(ang) * 0.7);
            }
        }

        if (!this.reducedMotion) {
            this.updateBlink(dt);
        }

        this.syncDomElements();
        this.renderer.render(this.scene, this.camera);

        // If reduced-motion and settled, pause RAF to save CPU completely
        const settled =
            Math.abs(this.current.x - this.target.x) < 0.5 &&
            Math.abs(this.current.y - this.target.y) < 0.5 &&
            Math.abs(this.current.size - this.target.size) < 0.5 &&
            Math.abs(this.current.yaw - look.yaw) < 0.004 &&
            Math.abs(this.current.pitch - look.pitch) < 0.004 &&
            Math.abs(this.hopOffset) < 0.005;

        if (this.reducedMotion && settled) {
            this.rafId = null;
            return;
        }

        this.rafId = requestAnimationFrame(() => this.loop());
    }

    updateBlink(dt) {
        if (!this.leftEye || !this.rightEye) return;
        if (!this.isBlinking) {
            this.blinkTimer -= dt;
            if (this.blinkTimer <= 0) {
                this.isBlinking = true;
                this.blinkProgress = 0;
                this.blinkTimer = 3.4 + Math.random() * 2.8;
            }
            return;
        }
        this.blinkProgress += dt * 7.2;
        if (this.blinkProgress >= Math.PI) {
            this.leftEye.scale.copy(this.leftEyeBaseScale);
            this.rightEye.scale.copy(this.rightEyeBaseScale);
            this.isBlinking = false;
            return;
        }
        const closeAmt = 1 - Math.sin(this.blinkProgress) * 0.88;
        this.leftEye.scale.y = this.leftEyeBaseScale.y * closeAmt;
        this.rightEye.scale.y = this.rightEyeBaseScale.y * closeAmt;
    }
}
