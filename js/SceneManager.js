import * as THREE from 'three';

export class SceneManager {
    constructor(gameState) {
        this.gameState = gameState;
        this.container = document.getElementById('game-container');

        this.initScene();
        this.createStarfield();
    }

    initScene() {
        // 1. Scene
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x000000, 0.001);

        // 2. Camera
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.z = 5;

        // 3. Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Optimize for mobile
        this.container.appendChild(this.renderer.domElement);

        // 4. Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
    }

    createStarfield() {
        // Create a simple particle system for stars
        const geometry = new THREE.BufferGeometry();
        const count = 2000;
        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count * 3; i++) {
            positions[i] = (Math.random() - 0.5) * 50; // Spread stars in a 50x50x50 cube
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            size: 0.05,
            color: 0xffffff,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
        });

        this.starfield = new THREE.Points(geometry, material);
        this.scene.add(this.starfield);
    }

    createClickEffect(clientX, clientY) {
        // Convert screen coordinates to normalized device coordinates (NDC)
        const mouse = new THREE.Vector2();
        mouse.x = (clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(clientY / window.innerHeight) * 2 + 1;

        // Create a raycaster to find where in 3D space we clicked (projected onto a plane at z=0)
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, this.camera);

        // Define a plane at z=0 for the click to land on
        const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        const target = new THREE.Vector3();
        raycaster.ray.intersectPlane(plane, target);

        // Spawn particles at the intersection point
        if (target) {
            this.spawnExplosion(target);
        }
    }

    spawnExplosion(position) {
        const particleCount = 20;
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const velocities = [];

        for (let i = 0; i < particleCount; i++) {
            positions.push(position.x, position.y, position.z);

            // Random velocity in a sphere
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const speed = 0.5 + Math.random() * 1.5;

            velocities.push(
                Math.sin(phi) * Math.cos(theta) * speed,
                Math.sin(phi) * Math.sin(theta) * speed,
                Math.cos(phi) * speed
            );
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0x00ffff,
            size: 0.2,
            transparent: true,
            opacity: 1.0
        });

        const particles = new THREE.Points(geometry, material);
        this.scene.add(particles);

        // Add to a list of active effects to animate/cleanup
        if (!this.effects) this.effects = [];
        this.effects.push({
            mesh: particles,
            velocities: velocities,
            age: 0,
            maxAge: 1.0 // seconds
        });
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    update(deltaTime) {
        const dt = deltaTime / 1000; // seconds

        // Slowly rotate the starfield for a dynamic effect
        if (this.starfield) {
            this.starfield.rotation.y += 0.05 * dt;
        }

        // Rotate Star
        if (this.starMesh) {
            this.starMesh.rotation.y -= 0.1 * dt;

            // Pulse effect
            const time = Date.now() * 0.001;
            const scale = 1 + Math.sin(time * 2) * 0.02;
            this.starMesh.scale.set(scale, scale, scale);
        }

        // Update effects
        if (this.effects) {
            // ... (existing effect logic)
            for (let i = this.effects.length - 1; i >= 0; i--) {
                const effect = this.effects[i];
                effect.age += dt;

                if (effect.age >= effect.maxAge) {
                    this.scene.remove(effect.mesh);
                    effect.mesh.geometry.dispose();
                    effect.mesh.material.dispose();
                    this.effects.splice(i, 1);
                } else {
                    const positions = effect.mesh.geometry.attributes.position.array;
                    for (let j = 0; j < effect.velocities.length / 3; j++) {
                        positions[j * 3] += effect.velocities[j * 3] * dt;
                        positions[j * 3 + 1] += effect.velocities[j * 3 + 2] * dt;
                        positions[j * 3 + 2] += effect.velocities[j * 3 + 2] * dt;
                    }
                    effect.mesh.geometry.attributes.position.needsUpdate = true;
                    effect.mesh.material.opacity = 1.0 - (effect.age / effect.maxAge);
                }
            }
        }

        this.renderer.render(this.scene, this.camera);
    }

    createStar() {
        if (this.starMesh) return;

        // Simple glowing sphere for the star
        const geometry = new THREE.SphereGeometry(1, 32, 32);
        const material = new THREE.MeshBasicMaterial({
            color: 0xffff00,
            transparent: true,
            opacity: 0.9
        });

        // Add a "Glow" using a larger inverted sphere or sprite (simplified here to just a mesh)
        // For a better look, we might use a shader later

        this.starMesh = new THREE.Mesh(geometry, material);
        this.scene.add(this.starMesh);

        // Add a point light
        const light = new THREE.PointLight(0xffaa00, 2, 50);
        this.starMesh.add(light);
    }
}
