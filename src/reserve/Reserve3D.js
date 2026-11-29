import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { zones } from './reserveData';

/* ============================================================
   Reserve3D — an imperative Three.js scene for the "Bornean
   Rainforest & Tech Research Reserve" diorama.

   Responsibilities (each in its own clearly-marked section):
     scene  : renderer, camera, lighting, sky/fog, water
     world  : island terrain, boardwalks, rivers, foliage (instanced)
     zones  : five landmarks + glowing pressure pads
     rover  : the solar rover + lightweight arcade physics
     props  : knockable crates / barrels / buoys / cones
     fx     : dust + water-splash particles, ripple rings
     input  : keyboard, joystick, tap-to-drive
     loop   : fixed update + render
   ============================================================ */

const ISLAND_RADIUS = 34;
const MAX_SPEED = 18;
const BOOST_SPEED = 30;
const ACCEL = 32;
const BRAKE = 48;
const TURN = 3.4;
const ROVER_RADIUS = 1.05;
const SPAWN = [-7, -5];
const SPAWN_HEADING = Math.atan2(7, 5); // facing base camp

const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({
    color, roughness: opts.roughness ?? 0.85, metalness: opts.metalness ?? 0.05,
    flatShading: true, ...opts
});

function makeTextTexture(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 144;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#2a1c10';
    ctx.fillRect(0, 0, 512, 144);
    ctx.fillStyle = '#f4e8c8';
    ctx.font = 'bold 36px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 74);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

export default class Reserve3D {
    constructor(container, { onZone, onZoneExit, onReady } = {}) {
        this.container = container;
        this.onZone = onZone || (() => {});
        this.onZoneExit = onZoneExit || (() => {});
        this.onReady = onReady || (() => {});

        this.clock = new THREE.Clock();
        this.input = { steer: 0, throttle: 0, driveTarget: null };
        this.keys = new Set();
        this.currentZone = null;
        this.zoneCooldown = 0;
        this.paused = true;
        this.jumpQueued = false;
        this.jumpCooldown = 0;

        this.props = [];
        this.particles = [];
        this.ripples = [];
        this.physicsWorld = null;
        this.roverBody = null;
        this.landmarkBodies = [];

        this._init();
        this._bindInput();
        this._bindResize();

        this.renderer.setAnimationLoop(this._tick);
        this.onReady();
    }

    /* -------------------------------------------------------- scene */

    _init() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color('#cfe7d6');
        this.scene.fog = new THREE.Fog('#cfe7d6', 60, 170);

        const w = this.container.clientWidth || 1;
        const h = this.container.clientHeight || 1;
        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(w, h);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.container.appendChild(this.renderer.domElement);

        this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 400);

        // warm tropical daylight: hemisphere fill + a single key sun
        this.scene.add(new THREE.HemisphereLight('#ffffff', '#1d3a26', 1.15));
        const sun = new THREE.DirectionalLight('#fff1dc', 2.6);
        sun.position.set(34, 58, 26);
        sun.castShadow = true;
        sun.shadow.mapSize.set(2048, 2048);
        sun.shadow.camera.left = -60;
        sun.shadow.camera.right = 60;
        sun.shadow.camera.top = 60;
        sun.shadow.camera.bottom = -60;
        sun.shadow.camera.near = 5;
        sun.shadow.camera.far = 160;
        sun.shadow.bias = -0.0005;
        this.scene.add(sun);

        // ---- physics (cannon-es) ----
        this.physicsWorld = new CANNON.World();
        this.physicsWorld.gravity.set(0, -14, 0);
        this.physicsWorld.broadphase = new CANNON.SAPBroadphase(this.physicsWorld);
        this.physicsWorld.defaultContactMaterial.friction = 0.45;
        this.physicsWorld.defaultContactMaterial.restitution = 0.15;
        this.groundMat = new CANNON.Material('ground');
        this.crateMat = new CANNON.Material('crate');
        this.barrelMat = new CANNON.Material('barrel');
        this.roverMat = new CANNON.Material('rover');
        this.physicsWorld.addContactMaterial(new CANNON.ContactMaterial(this.groundMat, this.crateMat, { friction: 0.6, restitution: 0.25 }));
        this.physicsWorld.addContactMaterial(new CANNON.ContactMaterial(this.groundMat, this.barrelMat, { friction: 0.3, restitution: 0.3 }));
        this.physicsWorld.addContactMaterial(new CANNON.ContactMaterial(this.groundMat, this.roverMat, { friction: 0, restitution: 0 }));
        const groundBody = new CANNON.Body({ mass: 0, material: this.groundMat, shape: new CANNON.Plane() });
        groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
        groundBody.position.y = 0;
        this.physicsWorld.addBody(groundBody);

        this._buildWorld();
        this._buildZones();
        this._buildRover();
        this._buildProps();
        this._buildParticles();

        this.camera.position.set(
            SPAWN[0] - Math.sin(SPAWN_HEADING) * 9,
            4.4,
            SPAWN[1] - Math.cos(SPAWN_HEADING) * 9
        );
        this.camera.lookAt(SPAWN[0] + Math.sin(SPAWN_HEADING) * 7, 1.2, SPAWN[1] + Math.cos(SPAWN_HEADING) * 7);
    }

    /* -------------------------------------------------------- world */

    _buildWorld() {
        this.world = new THREE.Group();
        this.scene.add(this.world);

        // the island — a low-poly faceted cylinder
        const island = new THREE.Mesh(
            new THREE.CylinderGeometry(ISLAND_RADIUS, ISLAND_RADIUS + 4, 2.2, 7),
            mat('#4caf50')
        );
        island.position.y = -1.1;
        island.receiveShadow = true;
        this.world.add(island);

        // a sandy cap so the play area reads warmer
        const cap = new THREE.Mesh(
            new THREE.CylinderGeometry(ISLAND_RADIUS - 0.4, ISLAND_RADIUS, 0.12, 7),
            mat('#c8b98a')
        );
        cap.position.y = 0.05;
        cap.receiveShadow = true;
        this.world.add(cap);

        // the surrounding river
        this.water = new THREE.Mesh(
            new THREE.PlaneGeometry(220, 220),
            new THREE.MeshStandardMaterial({ color: '#2f7fb8', roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.85 })
        );
        this.water.rotation.x = -Math.PI / 2;
        this.water.position.y = -1.3;
        this.world.add(this.water);

        // a shallow river crossing (visually a darker strip across the path)
        this._addRiverStrip([16, 4], [24, 8]);
        this._addRiverStrip([-2, -16], [8, -24]);

        // boardwalk planks connecting the zones in order
        this._buildBoardwalk();

        // foliage ring (instanced trunks + canopies)
        this._buildFoliage();
    }

    _addRiverStrip(a, b) {
        const dir = new THREE.Vector3(b[0] - a[0], 0, b[1] - a[1]);
        const len = dir.length();
        const strip = new THREE.Mesh(
            new THREE.BoxGeometry(len, 0.16, 6),
            mat('#3a8cc4', { roughness: 0.35, transparent: true, opacity: 0.9 })
        );
        strip.position.set((a[0] + b[0]) / 2, -0.5, (a[1] + b[1]) / 2);
        strip.rotation.y = Math.atan2(dir.x, dir.z);
        this.world.add(strip);
    }

    _buildBoardwalk() {
        const PAD_CLEAR = 2.7; // keep planks clear of the pressure pads
        const pts = zones.map((z) => new THREE.Vector3(z.position[0], 0.08, z.position[1]));
        const clearOfPads = (p) => zones.every((z) => Math.hypot(p.x - z.position[0], p.z - z.position[1]) >= PAD_CLEAR);
        for (let i = 0; i < pts.length; i++) {
            const a = pts[i];
            const b = pts[(i + 1) % pts.length];
            const dir = b.clone().sub(a);
            const len = dir.length();
            const n = Math.max(1, Math.round(len / 2.6));
            for (let j = 0; j < n; j++) {
                const plank = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.6), mat('#8b5a2b'));
                plank.position.copy(a).addScaledVector(dir, (j + 0.5) / n);
                plank.position.y = 0.08;
                if (!clearOfPads(plank.position)) continue;
                plank.rotation.y = Math.atan2(dir.x, dir.z);
                plank.receiveShadow = true;
                this.world.add(plank);
            }
        }
    }

    _buildFoliage() {
        const treeCount = 110;
        const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.28, 1.6, 5), mat('#6b4a2a'), treeCount);
        const canopies = new THREE.InstancedMesh(new THREE.ConeGeometry(1.05, 2.6, 6), mat('#2f9e5f'), treeCount);
        trunks.castShadow = true;
        canopies.castShadow = true;

        const s = new THREE.Vector3();
        const p = new THREE.Vector3();
        const dummy = new THREE.Object3D();

        let placed = 0;
        let guard = 0;
        while (placed < treeCount && guard < treeCount * 6) {
            guard++;
            const ang = Math.random() * Math.PI * 2;
            const r = 22 + Math.random() * (ISLAND_RADIUS - 24);
            p.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);

            // keep the boardwalk path clear
            if (zones.some((z) => Math.hypot(p.x - z.position[0], p.z - z.position[1]) < 5)) continue;

            const sc = 0.8 + Math.random() * 1.2;
            p.y = -1.0;
            s.set(sc, sc, sc);
            dummy.position.copy(p);
            dummy.rotation.y = Math.random() * Math.PI * 2;
            dummy.scale.copy(s);
            dummy.updateMatrix();
            trunks.setMatrixAt(placed, dummy.matrix);

            p.y = 0.8 * sc;
            dummy.position.copy(p);
            dummy.rotation.y = Math.random() * Math.PI * 2;
            dummy.scale.copy(s);
            dummy.updateMatrix();
            canopies.setMatrixAt(placed, dummy.matrix);
            placed++;
        }
        trunks.instanceMatrix.needsUpdate = true;
        canopies.instanceMatrix.needsUpdate = true;
        this.world.add(trunks, canopies);
    }

    /* -------------------------------------------------------- zones */

    _buildZones() {
        this.zoneRefs = zones.map((z) => {
            const group = new THREE.Group();
            group.position.set(z.position[0], 0, z.position[1]);
            group.rotation.y = z.heading;
            this.world.add(group);

            // glowing pressure pad
            const padMat = new THREE.MeshStandardMaterial({ color: z.color, emissive: z.color, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.2 });
            const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.14, 20), padMat);
            pad.position.y = 0.05;
            pad.receiveShadow = true;
            group.add(pad);

            const ring = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.07, 8, 40), new THREE.MeshBasicMaterial({ color: '#dff7ff' }));
            ring.rotation.x = Math.PI / 2;
            ring.position.y = 0.18;
            group.add(ring);

            this._buildLandmark(group, z.id);
            return { padMat, ring, group, pos: new THREE.Vector3(z.position[0], 0, z.position[1]), id: z.id };
        });
    }

    _buildLandmark(group, id) {
        const add = (geo, color, x, y, z, opts = {}) => {
            const mesh = new THREE.Mesh(geo, mat(color, opts));
            mesh.position.set(x, y, z);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            group.add(mesh);
            return mesh;
        };
        const register = (x, z, r) => {
            const h = group.rotation.y;
            const c = Math.cos(h);
            const s = Math.sin(h);
            const body = new CANNON.Body({ mass: 0, shape: new CANNON.Cylinder(r, r, 3, 8) });
            body.position.set(group.position.x + x * c + z * s, 1.5, group.position.z - x * s + z * c);
            this.physicsWorld.addBody(body);
            this.landmarkBodies.push(body);
        };

        if (id === 'camp') {
            // --- raised timber deck ---
            add(new THREE.BoxGeometry(4.2, 0.3, 3.4), '#7a4a24', 0, 0.15, -5.2);

            // --- main cabin walls ---
            add(new THREE.BoxGeometry(3.0, 2.2, 3.0), '#8b5a2b', 0, 1.4, -5.2);

            // darker timber corner pillars
            [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].forEach(([px, pz]) => {
                add(new THREE.BoxGeometry(0.24, 2.3, 0.24), '#5d3a1a', px, 1.45, -5.2 + pz);
            });

            // recessed front door (faces the pad, +z)
            add(new THREE.BoxGeometry(0.9, 1.7, 0.1), '#3a2412', 0, 1.15, -3.66);

            // warm glowing windows (front + side)
            const winGeo = new THREE.BoxGeometry(0.55, 0.5, 0.06);
            const winMat = new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffb84d', emissiveIntensity: 1.6, roughness: 0.4, flatShading: true });
            [[-0.8, -3.66, 0], [0.8, -3.66, 0], [-1.5, -5.2, Math.PI / 2], [1.5, -5.2, Math.PI / 2]].forEach(([wx, wz, ry]) => {
                const w = new THREE.Mesh(winGeo, winMat);
                w.position.set(wx, 1.7, wz);
                w.rotation.y = ry;
                group.add(w);
            });

            // aligned pyramid roof: square base, 0.3 overhang on all sides
            const roof = add(new THREE.ConeGeometry(3.6 / Math.SQRT2, 1.4, 4), '#5d3a1a', 0, 3.2, -5.2);
            roof.rotation.y = Math.PI / 4;

            // --- solar array on an angled steel pole (clear of the walls) ---
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.0, 8), mat('#455a64', { metalness: 0.7, roughness: 0.3 }));
            pole.position.set(2.7, 1.8, -5.2);
            pole.castShadow = true;
            group.add(pole);
            const frame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 1.3), mat('#1b1b1b', { metalness: 0.6, roughness: 0.3 }));
            frame.position.set(2.7, 3.3, -5.2);
            frame.rotation.x = -0.55;
            frame.castShadow = true;
            group.add(frame);
            const solar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, 1.1), mat('#1d3f8a', { metalness: 0.6, roughness: 0.25 }));
            solar.position.set(2.7, 3.36, -5.2);
            solar.rotation.x = -0.55;
            solar.castShadow = true;
            group.add(solar);

            // --- welcome signboard with canvas-rendered text ---
            const signTex = makeTextTexture('BASE CAMP — ABOUT ME');
            [-0.7, 0.7].forEach((sz) => {
                add(new THREE.BoxGeometry(0.1, 1.4, 0.1), '#5d3a1a', -3.2, 1.0, -5.2 + sz);
            });
            add(new THREE.BoxGeometry(2.2, 0.7, 0.08), '#8b5a2b', -3.2, 1.75, -5.2);
            const textPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.5), new THREE.MeshBasicMaterial({ map: signTex }));
            textPlane.position.set(-3.2, 1.75, -5.15);
            group.add(textPlane);

            // colliders
            register(0, -5.2, 2.4);
            register(2.7, -5.2, 0.8);
            register(-3.2, -5.2, 0.9);
        } else if (id === 'observatory') {
            add(new THREE.CylinderGeometry(1, 1.3, 7, 6), '#cfd8dc', 0, 3.5, 0);
            add(new THREE.SphereGeometry(1.5, 8, 6), '#a7b8bf', 0, 7.4, 0);
            this.radar = new THREE.Group();
            this.radar.position.set(0, 8.4, 0);
            group.add(this.radar);
            const dish = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.9, 6), mat('#9fb3ba'));
            dish.rotation.x = -0.6;
            this.radar.add(dish);
            // floating bar chart
            [1.2, 2, 1.5, 2.6].forEach((hh, i) => {
                add(new THREE.BoxGeometry(0.5, hh, 0.5), '#3b82f6', -2 + i * 1.3, 9 + hh / 2, 0.5);
            });
            register(0, 0, 1.0);
        } else if (id === 'sanctuary') {
            // education: a schoolhouse, a book stack, a graduation cap on a stand
            add(new THREE.BoxGeometry(4, 2.4, 3), '#c9b98a', 0, 1.2, -3.8);
            add(new THREE.ConeGeometry(3, 1.4, 4), '#8b5a2b', 0, 2.9, -3.8);
            add(new THREE.BoxGeometry(1.5, 0.3, 1.0), '#2f6fb0', 3.2, 0.15, -1.5);
            add(new THREE.BoxGeometry(1.3, 0.3, 0.9), '#d95d39', 3.3, 0.45, -1.5);
            add(new THREE.BoxGeometry(1.6, 0.3, 1.0), '#2f9e6e', 3.2, 0.75, -1.5);
            add(new THREE.CylinderGeometry(0.12, 0.12, 2.4, 6), '#8b5a2b', -3, 1.2, 1);
            add(new THREE.BoxGeometry(1.9, 0.12, 1.9), '#1f3a2b', -3, 2.5, 1);
            add(new THREE.CylinderGeometry(0.5, 0.55, 0.45, 12), '#1f3a2b', -3, 2.2, 1);
            register(0, -3.8, 2.2);
            register(3.2, -1.5, 1.2);
            register(-3, 1, 1.1);
        } else if (id === 'workshop') {
            // garage + server racks + stacked crates
            add(new THREE.BoxGeometry(4, 2.2, 3), '#b0bec5', 0, 1.1, -3.4);
            add(new THREE.CylinderGeometry(1.6, 1.6, 0.2, 12), '#455a64', 0, 2.4, -3.4);
            for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(1, 2.4, 0.7), '#263238', -3.6, 1.2, 2 + i * 0.8);
            register(0, -3.4, 2.0);
            register(-3.6, 2.8, 1.4);
        } else if (id === 'trailhead') {
            // finish arch + two billboards
            add(new THREE.BoxGeometry(0.5, 4, 0.5), '#5d3a1a', -2.6, 2, 0);
            add(new THREE.BoxGeometry(0.5, 4, 0.5), '#5d3a1a', 2.6, 2, 0);
            add(new THREE.BoxGeometry(6, 0.7, 0.5), '#8b5a2b', 0, 4.2, 0);
            add(new THREE.BoxGeometry(2.4, 1.4, 0.2), '#e8d5a0', -1.6, 1.4, 3);
            add(new THREE.BoxGeometry(2.4, 1.4, 0.2), '#e8d5a0', 1.6, 1.4, 3);
            register(-2.6, 0, 0.4);
            register(2.6, 0, 0.4);
            register(-1.6, 3, 0.7);
            register(1.6, 3, 0.7);
        }
    }

    /* -------------------------------------------------------- rover */

    _buildRover() {
        this.rover = new THREE.Group();
        this.world.add(this.rover);
        this.roverPos = new THREE.Vector3(SPAWN[0], 0, SPAWN[1]);
        this.roverHeading = SPAWN_HEADING;
        this.roverSpeed = 0;
        this.bodyBob = 0;

        // rounded bumper collider (vertical cylinder), driven by velocity each frame
        this.roverBody = new CANNON.Body({
            mass: 4,
            material: this.roverMat,
            shape: new CANNON.Cylinder(ROVER_RADIUS, ROVER_RADIUS, 0.9, 10),
            position: new CANNON.Vec3(SPAWN[0], 0.45, SPAWN[1]),
            angularDamping: 0.95,
            linearDamping: 0
        });
        this.roverBody.fixedRotation = true;
        this.roverBody.allowSleep = false;
        this.physicsWorld.addBody(this.roverBody);

        const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.6, 2.1), mat('#e07b39'));
        body.position.y = 0.55;
        body.castShadow = true;
        this.rover.add(body);

        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 1.1), mat('#263238', { metalness: 0.4, roughness: 0.4 }));
        cabin.position.set(0, 1.05, 0.1);
        cabin.castShadow = true;
        this.rover.add(cabin);

        // solar panel roof on a frame
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 1.3), mat('#1b1b1b', { metalness: 0.5, roughness: 0.4 }));
        frame.position.set(0, 1.55, -0.1);
        this.rover.add(frame);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 1.2), mat('#1d3f8a', { metalness: 0.6, roughness: 0.25 }));
        panel.position.set(0, 1.6, -0.1);
        panel.castShadow = true;
        this.rover.add(panel);

        // wheels: all spin, front two steer via their pivot groups
        this.wheels = [];
        this.frontPivots = [];
        [[-0.8, -0.95], [0.8, -0.95], [-0.8, 0.95], [0.8, 0.95]].forEach(([x, z]) => {
            const pivot = new THREE.Group();
            pivot.position.set(x, 0.34, z);
            const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.28, 12), mat('#1b1b1b', { roughness: 0.6 }));
            wheel.rotation.z = Math.PI / 2;
            wheel.castShadow = true;
            pivot.add(wheel);
            this.rover.add(pivot);
            this.wheels.push(wheel);
            if (z > 0) this.frontPivots.push(pivot);
        });
    }

    /* -------------------------------------------------------- props */

    _buildProps() {
        const mk = (geo, color, x, y, z, opts = {}) => {
            const m = new THREE.Mesh(geo, mat(color, opts));
            m.position.set(x, y, z);
            m.castShadow = true;
            m.receiveShadow = true;
            return m;
        };

        // wooden crate: plank slats + cross-bracing
        const crateMesh = () => {
            const g = new THREE.Group();
            g.add(mk(new THREE.BoxGeometry(0.8, 0.8, 0.8), '#8b5a2b', 0, 0, 0));
            g.add(mk(new THREE.BoxGeometry(0.86, 0.14, 0.86), '#7a4a24', 0, 0.28, 0));
            g.add(mk(new THREE.BoxGeometry(0.86, 0.14, 0.86), '#7a4a24', 0, -0.28, 0));
            const brace = mk(new THREE.BoxGeometry(0.06, 0.72, 0.06), '#5d3a1a', 0.34, 0, 0.34);
            brace.rotation.z = Math.PI / 4;
            g.add(brace);
            return g;
        };

        // data buoy / barrel: metallic ribs + glowing cyan sensor ring
        const barrelMesh = (color) => {
            const g = new THREE.Group();
            g.add(mk(new THREE.CylinderGeometry(0.45, 0.45, 1, 12), color, 0, 0, 0, { metalness: 0.5, roughness: 0.35 }));
            for (let i = -1; i <= 1; i++) {
                g.add(mk(new THREE.TorusGeometry(0.45, 0.04, 6, 24), '#b0bec5', 0, i * 0.28, 0, { metalness: 0.7, roughness: 0.3 }));
            }
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: '#2ff3ff' }));
            ring.position.y = -0.42;
            g.add(ring);
            return g;
        };

        // traffic cone with a reflective stripe
        const coneMesh = () => {
            const g = new THREE.Group();
            g.add(mk(new THREE.ConeGeometry(0.45, 0.9, 10), '#f2c14e', 0, 0, 0));
            g.add(mk(new THREE.TorusGeometry(0.42, 0.05, 6, 24), '#ffffff', 0, -0.2, 0));
            return g;
        };

        // round data buoy with a glowing equatorial ring
        const buoyMesh = () => {
            const g = new THREE.Group();
            g.add(mk(new THREE.SphereGeometry(0.55, 12, 10), '#ff7f50', 0, 0, 0));
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: '#2ff3ff' }));
            ring.rotation.x = Math.PI / 2;
            g.add(ring);
            return g;
        };

        const defs = [
            { kind: 'crate', p: [6, 5], make: crateMesh },
            { kind: 'crate', p: [7, 6], make: crateMesh },
            { kind: 'barrel', p: [-6, 6], make: () => barrelMesh('#2f6fb0') },
            { kind: 'barrel', p: [12, -12], make: () => barrelMesh('#d95d39') },
            { kind: 'cone', p: [-8, -8], make: coneMesh },
            { kind: 'buoy', p: [22, 2], make: buoyMesh },
            { kind: 'cone', p: [4, -12], make: coneMesh },
            { kind: 'crate', p: [-12, 12], make: crateMesh }
        ];

        defs.forEach((d) => {
            const mesh = d.make();
            mesh.position.set(d.p[0], 0, d.p[1]);
            this.world.add(mesh);

            let shape, mass, bodyY, matRef;
            if (d.kind === 'crate') {
                shape = new CANNON.Box(new CANNON.Vec3(0.4, 0.4, 0.4));
                mass = 2.5; bodyY = 0.4; matRef = this.crateMat;
            } else if (d.kind === 'barrel') {
                shape = new CANNON.Cylinder(0.45, 0.45, 1, 12);
                mass = 1.8; bodyY = 0.5; matRef = this.barrelMat;
            } else if (d.kind === 'cone') {
                shape = new CANNON.Cylinder(0.15, 0.45, 0.9, 12);
                mass = 0.6; bodyY = 0.45; matRef = this.barrelMat;
            } else {
                shape = new CANNON.Sphere(0.55);
                mass = 0.7; bodyY = 0.55; matRef = this.barrelMat;
            }

            const body = new CANNON.Body({ mass, shape, material: matRef, position: new CANNON.Vec3(d.p[0], bodyY, d.p[1]) });
            body.angularDamping = d.kind === 'crate' ? 0.5 : (d.kind === 'barrel' ? 0.35 : 0.5);
            body.linearDamping = d.kind === 'barrel' ? 0.45 : 0.08;
            this.physicsWorld.addBody(body);

            this.props.push({ mesh, body, kind: d.kind });
        });
    }

    /* -------------------------------------------------------- fx */

    _buildParticles() {
        this.PARTICLE_N = 260;
        this.particleGeom = new THREE.BufferGeometry();
        this.particlePos = new Float32Array(this.PARTICLE_N * 3);
        this.particleCol = new Float32Array(this.PARTICLE_N * 3);
        this.particleGeom.setAttribute('position', new THREE.BufferAttribute(this.particlePos, 3));
        this.particleGeom.setAttribute('color', new THREE.BufferAttribute(this.particleCol, 3));
        const points = new THREE.Points(this.particleGeom, new THREE.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false }));
        this.particlesMesh = points;
        this.world.add(points);

        for (let i = 0; i < 4; i++) {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: '#dff7ff', transparent: true, opacity: 0 }));
            ring.rotation.x = Math.PI / 2;
            this.world.add(ring);
            this.ripples.push({ mesh: ring, t: 99 });
        }
        this.rippleTimer = 0;
    }

    _emit(x, y, z, color, count = 14, up = 3) {
        for (let i = 0; i < this.PARTICLE_N; i++) {
            if (!this.particles[i] || this.particles[i].life <= 0) {
                if (this.particles.length <= i) {
                    this.particles[i] = { life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, c: new THREE.Color(color) };
                }
                const p = this.particles[i];
                p.life = 0.6 + Math.random() * 0.4;
                p.x = x + (Math.random() - 0.5) * 0.4;
                p.y = y + 0.1;
                p.z = z + (Math.random() - 0.5) * 0.4;
                const a = Math.random() * Math.PI * 2;
                const sp = 0.6 + Math.random() * 1.4;
                p.vx = Math.cos(a) * sp;
                p.vz = Math.sin(a) * sp;
                p.vy = up + Math.random() * 1.5;
                p.c.set(color);
                count--;
                if (count <= 0) break;
            }
        }
    }

    _spawnRipple(x, z) {
        const r = this.ripples.find((r) => r.t > 1.6);
        if (!r) return;
        r.t = 0;
        r.mesh.position.set(x, -1.2, z);
    }

    /* -------------------------------------------------------- input */

    _bindInput() {
        this._keydown = (e) => {
            this.keys.add(e.code);
            // queue a jump only on the initial press — ignore OS key auto-repeat
            if (e.code === 'Space' && !e.repeat) this.jumpQueued = true;
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
        };
        this._keyup = (e) => this.keys.delete(e.code);
        window.addEventListener('keydown', this._keydown);
        window.addEventListener('keyup', this._keyup);
    }

    _readInput() {
        let steer = 0;
        let throttle = 0;
        if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) steer -= 1;
        if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) steer += 1;
        if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) throttle += 1;
        if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) throttle -= 1;

        // joystick / tap drive takes priority when present
        if (this.joystick) {
            steer = this.joystick.x;
            throttle = this.joystick.y;
        } else if (this.input.driveTarget) {
            steer = 0;
            throttle = 1;
        }

        this.input.steer = steer;
        this.input.throttle = throttle;
        this.input.boost = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    }

    /* public API used by the React shell */

    setJoystick(x, y) { this.joystick = { x, y }; }
    clearJoystick() { this.joystick = null; }
    jump() { this.jumpQueued = true; }

    tapDrive(worldX, worldZ) {
        this.input.driveTarget = new THREE.Vector2(worldX, worldZ);
        this.input.driveTimer = 3;
    }

    /* Convert a pointer tap into a world-space drive target. */
    tapAt(clientX, clientY) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(nx, ny), this.camera);
        const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const hit = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(plane, hit)) this.tapDrive(hit.x, hit.z);
    }

    getTelemetry() {
        return {
            speed: this.roverSpeed,
            boost: !!this.input.boost,
            x: this.roverPos.x,
            z: this.roverPos.z,
            heading: this.roverHeading,
            currentZone: this.currentZone
        };
    }

    teleport(id) {
        const z = zones.find((z) => z.id === id);
        if (!z) return;
        this.roverPos.set(z.position[0], 0, z.position[1]);
        this.roverHeading = z.heading;
        this.roverSpeed = 0;
        this.input.driveTarget = null;
        if (this.roverBody) {
            this.roverBody.position.set(z.position[0], 0.45, z.position[1]);
            this.roverBody.velocity.set(0, 0, 0);
        }
        this._emit(z.position[0], 0.4, z.position[1], '#dff7ff', 20, 4);
        this._spawnRipple(z.position[0], z.position[1]);
        this._snapCamera = 1;
    }

    /* -------------------------------------------------------- update */

    _tick = () => {
        const dt = Math.min(this.clock.getDelta(), 0.05);
        if (!this.paused) {
            this._readInput();
            this._controlRover(dt);
            this.physicsWorld.step(1 / 60, dt, 3);
            this._syncRover(dt);
            this._syncProps();
            this._updateParticles(dt);
            this._updateZones(dt);
            this._updateWater(dt);
            this._updateCamera(dt);
        }
        this.renderer.render(this.scene, this.camera);
    };

    setPaused(value) {
        this.paused = value;
        if (value) {
            this.keys.clear();
            this.joystick = null;
            this.input.steer = 0;
            this.input.throttle = 0;
            this.jumpQueued = false;
        }
        this.clock.getDelta(); // drain the accumulated frame time
    }

    _controlRover(dt) {
        const { steer, throttle } = this.input;

        // keep the body awake and smooth the steering input
        this.roverBody.wakeUp();
        if (this.steerSmooth === undefined) this.steerSmooth = 0;
        this.steerSmooth = THREE.MathUtils.lerp(this.steerSmooth, steer, 1 - Math.pow(0.0001, dt));
        const smooth = Math.abs(this.steerSmooth) < 0.02 ? 0 : this.steerSmooth;
        this.input.steer = smooth;

        // start from the physics body's actual position
        this.roverPos.x = this.roverBody.position.x;
        this.roverPos.z = this.roverBody.position.z;

        // tap-to-drive: steer toward the tapped point
        if (this.input.driveTarget && !this.joystick) {
            const dx = this.input.driveTarget.x - this.roverPos.x;
            const dz = this.input.driveTarget.y - this.roverPos.z;
            const dist = Math.hypot(dx, dz);
            if (dist < 1.2) {
                this.input.driveTarget = null;
                this.input.driveTimer = 0;
            } else {
                const want = Math.atan2(dx, dz);
                let diff = want - this.roverHeading;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                this.roverHeading += THREE.MathUtils.clamp(diff, -TURN * dt, TURN * dt);
                this.input.steer = THREE.MathUtils.clamp(diff, -1, 1);
            }
        } else {
            const dir = throttle < 0 ? -1 : 1;
            const ratio = Math.abs(this.roverSpeed) / BOOST_SPEED;
            this.roverHeading -= smooth * TURN * dt * dir * (1 - ratio * 0.35);
        }

        const cap = this.input.boost ? BOOST_SPEED : MAX_SPEED;
        if (throttle > 0) {
            this.roverSpeed += ACCEL * dt;
        } else if (throttle < 0) {
            this.roverSpeed -= (this.roverSpeed > 0 ? BRAKE : ACCEL) * dt;
        } else {
            this.roverSpeed *= Math.pow(0.9, dt * 60); // coasting drag
        }
        this.roverSpeed = THREE.MathUtils.clamp(this.roverSpeed, -BOOST_SPEED * 0.5, cap);

        const fx = Math.sin(this.roverHeading);
        const fz = Math.cos(this.roverHeading);
        const drift = smooth * Math.abs(this.roverSpeed) * 0.24;
        this.roverPos.x += (fx * this.roverSpeed - fz * drift) * dt;
        this.roverPos.z += (fz * this.roverSpeed + fx * drift) * dt;

        // island boundary (soft)
        const r = Math.hypot(this.roverPos.x, this.roverPos.z);
        if (r > ISLAND_RADIUS - 1) {
            const n = r || 1;
            this.roverPos.x *= (ISLAND_RADIUS - 1) / n;
            this.roverPos.z *= (ISLAND_RADIUS - 1) / n;
            this.roverSpeed *= 0.4;
        }

        // splash when driving over a river strip
        const inWater = this._inRiver();
        if (inWater && Math.abs(this.roverSpeed) > 2 && this.splashTimer <= 0) {
            this._emit(this.roverPos.x, 0.2, this.roverPos.z, '#bfe4ff', 8, 2.5);
            this._spawnRipple(this.roverPos.x, this.roverPos.z);
            this.splashTimer = 0.16;
        }
        this.splashTimer = (this.splashTimer || 0) - dt;

        // dust when driving on land
        if (!inWater && Math.abs(this.roverSpeed) > 5 && this.dustTimer <= 0) {
            this._emit(this.roverPos.x, 0.1, this.roverPos.z, '#cbb07c', 3, 1.2);
            this.dustTimer = 0.2;
        }
        this.dustTimer = (this.dustTimer || 0) - dt;

        // drive the rigid body horizontally toward the intended position (leave Y to gravity/jump)
        this.roverBody.velocity.x = (this.roverPos.x - this.roverBody.position.x) / dt;
        this.roverBody.velocity.z = (this.roverPos.z - this.roverBody.position.z) / dt;
        this.roverBody.angularVelocity.set(0, 0, 0);

        // jump: single-shot, grounded-only, never buffered
        this.jumpCooldown = Math.max(0, this.jumpCooldown - dt);
        const grounded = this.roverBody.position.y <= 0.6 && this.roverBody.velocity.y <= 0.3;
        if (this.jumpQueued) {
            if (grounded && this.jumpCooldown <= 0) {
                this.roverBody.velocity.y = 9.5;
                this.jumpCooldown = 0.3;
                this._emit(this.roverPos.x, 0.2, this.roverPos.z, '#cbb07c', 6, 1.5);
            }
            this.jumpQueued = false;
        }

        // zone proximity: open on entry, close on exit
        this.zoneCooldown -= dt;
        this.zoneRefs.forEach((zr) => {
            const d = Math.hypot(zr.pos.x - this.roverPos.x, zr.pos.z - this.roverPos.z);
            if (d < 2.4 && this.currentZone !== zr.id && this.zoneCooldown <= 0) {
                this.currentZone = zr.id;
                this.zoneCooldown = 1.2;
                this.onZone(zr.id);
            }
        });
        if (this.currentZone) {
            const zr = this.zoneRefs.find((z) => z.id === this.currentZone);
            const d = zr ? Math.hypot(zr.pos.x - this.roverPos.x, zr.pos.z - this.roverPos.z) : 999;
            if (d > 2.6) {
                this.onZoneExit(this.currentZone);
                this.currentZone = null;
            }
        }
    }

    _syncRover(dt) {
        // read the body (no forced ground lock, so the jump works smoothly)
        this.roverPos.x = this.roverBody.position.x;
        this.roverPos.z = this.roverBody.position.z;

        const lift = this.roverBody.position.y - 0.45; // 0 when grounded
        this.bodyBob += dt * Math.abs(this.roverSpeed) * 3;
        this.rover.position.set(this.roverPos.x, lift + Math.abs(Math.sin(this.bodyBob)) * 0.04, this.roverPos.z);
        this.rover.rotation.y = this.roverHeading;
        const steer = this.input.steer;
        this.rover.rotation.z = -steer * 0.12 * (Math.abs(this.roverSpeed) > 0.3 ? 1 : 0);
        this.wheels.forEach((w) => { w.rotation.x += this.roverSpeed * dt * 3; });
        this.frontPivots.forEach((p) => { p.rotation.y = -steer * 0.45; });
    }

    _inRiver() {
        const { x, z } = this.roverPos;
        const between = (v, a, b) => v >= Math.min(a, b) - 1 && v <= Math.max(a, b) + 1;
        return (between(x, 16, 24) && between(z, 4, 8)) ||
               (between(x, -2, 8) && between(z, -16, -24));
    }

    _syncProps() {
        this.props.forEach((pr) => {
            pr.mesh.position.copy(pr.body.position);
            pr.mesh.quaternion.copy(pr.body.quaternion);
        });
    }

    _updateParticles(dt) {
        for (let i = 0; i < this.PARTICLE_N; i++) {
            const p = this.particles[i];
            if (p && p.life > 0) {
                p.life -= dt;
                p.vy -= 5 * dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.z += p.vz * dt;
                if (p.y < 0.02) { p.y = 0.02; p.vy *= -0.3; }
                this.particlePos[i * 3] = p.x;
                this.particlePos[i * 3 + 1] = p.y;
                this.particlePos[i * 3 + 2] = p.z;
                this.particleCol[i * 3] = p.c.r;
                this.particleCol[i * 3 + 1] = p.c.g;
                this.particleCol[i * 3 + 2] = p.c.b;
            } else {
                this.particlePos[i * 3 + 1] = -1000; // hide
            }
        }
        this.particleGeom.attributes.position.needsUpdate = true;
        this.particleGeom.attributes.color.needsUpdate = true;

        // ripple rings
        this.rippleTimer -= dt;
        if (this.rippleTimer <= 0) {
            const a = Math.random() * Math.PI * 2;
            this._spawnRipple(Math.cos(a) * 20, Math.sin(a) * 20);
            this.rippleTimer = 1.4;
        }
        this.ripples.forEach((r) => {
            r.t += dt;
            if (r.t < 1.6) {
                const k = r.t / 1.6;
                r.mesh.scale.setScalar(0.4 + k * 4);
                r.mesh.material.opacity = 0.5 * (1 - k);
            } else {
                r.mesh.material.opacity = 0;
            }
        });
    }

    _updateZones(dt) {
        this.zoneRefs.forEach((zr) => {
            zr.padMat.emissiveIntensity = 0.35 + Math.sin(this.clock.elapsedTime * 2 + zr.pos.x) * 0.2;
            zr.ring.rotation.z += dt * 0.8;
        });
        if (this.radar) this.radar.rotation.y += dt * 1.2;
    }

    _updateWater(dt) {
        // gentle movement so the river reads as alive
        this.water.position.y = -1.3 + Math.sin(this.clock.elapsedTime * 0.8) * 0.05;
    }

    _updateCamera(dt) {
        const s = Math.abs(this.roverSpeed);
        const h = this.roverHeading;
        const back = 6.5 + s * 0.12;
        const height = 3.8 + s * 0.06;
        const desired = new THREE.Vector3(
            this.roverPos.x - Math.sin(h) * back,
            height,
            this.roverPos.z - Math.cos(h) * back
        );
        if (this._snapCamera) {
            this.camera.position.copy(desired);
            this._snapCamera = 0;
        } else {
            this.camera.position.lerp(desired, 1 - Math.pow(0.0001, dt));
        }
        this.camera.lookAt(
            this.roverPos.x + Math.sin(h) * 7,
            1.2,
            this.roverPos.z + Math.cos(h) * 7
        );
        const fov = 56 + s * 1.1;
        if (Math.abs(this.camera.fov - fov) > 0.05) {
            this.camera.fov = fov;
            this.camera.updateProjectionMatrix();
        }
    }

    /* -------------------------------------------------------- resize / dispose */

    _bindResize() {
        this.resizeObserver = new ResizeObserver(() => {
            const w = this.container.clientWidth || 1;
            const h = this.container.clientHeight || 1;
            this.camera.aspect = w / h;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w, h);
        });
        this.resizeObserver.observe(this.container);
    }

    dispose() {
        this.renderer.setAnimationLoop(null);
        this.resizeObserver.disconnect();
        window.removeEventListener('keydown', this._keydown);
        window.removeEventListener('keyup', this._keyup);
        this.renderer.dispose();
        this.scene.traverse((o) => {
            if (o.geometry) o.geometry.dispose();
            if (o.material) {
                (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
            }
        });
        if (this.renderer.domElement.parentNode === this.container) {
            this.container.removeChild(this.renderer.domElement);
        }
    }
}
