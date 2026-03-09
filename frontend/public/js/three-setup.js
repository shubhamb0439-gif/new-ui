import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js';

export { THREE, OrbitControls, EffectComposer, RenderPass, UnrealBloomPass };

export class ParticleField {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      particleCount: options.particleCount || 1000,
      color: options.color || 0x00ffff,
      size: options.size || 0.05,
      range: options.range || 50
    };

    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.container.appendChild(this.renderer.domElement);

    this.createParticles();
    this.camera.position.z = 30;

    window.addEventListener('resize', () => this.onResize());
    this.animate();
  }

  createParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    const velocities = [];

    for (let i = 0; i < this.options.particleCount; i++) {
      positions.push(
        (Math.random() - 0.5) * this.options.range,
        (Math.random() - 0.5) * this.options.range,
        (Math.random() - 0.5) * this.options.range
      );
      velocities.push(
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.02
      );
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    this.velocities = velocities;

    const material = new THREE.PointsMaterial({
      color: this.options.color,
      size: this.options.size,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const positions = this.particles.geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] += this.velocities[i];
      positions[i + 1] += this.velocities[i + 1];
      positions[i + 2] += this.velocities[i + 2];

      if (Math.abs(positions[i]) > this.options.range / 2) this.velocities[i] *= -1;
      if (Math.abs(positions[i + 1]) > this.options.range / 2) this.velocities[i + 1] *= -1;
      if (Math.abs(positions[i + 2]) > this.options.range / 2) this.velocities[i + 2] *= -1;
    }
    this.particles.geometry.attributes.position.needsUpdate = true;
    this.particles.rotation.y += 0.001;

    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  }
}

export class HolographicSphere {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      radius: options.radius || 2,
      segments: options.segments || 64,
      color: options.color || 0x00ffff,
      emissive: options.emissive || 0x0088ff
    };

    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.container.appendChild(this.renderer.domElement);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.container.clientWidth, this.container.clientHeight),
      1.5, 0.4, 0.85
    );
    this.composer.addPass(bloomPass);

    this.createSphere();
    this.camera.position.z = 5;

    window.addEventListener('resize', () => this.onResize());
    this.animate();
  }

  createSphere() {
    const geometry = new THREE.IcosahedronGeometry(this.options.radius, this.options.segments);
    const material = new THREE.MeshPhongMaterial({
      color: this.options.color,
      emissive: this.options.emissive,
      wireframe: true,
      transparent: true,
      opacity: 0.7
    });

    this.sphere = new THREE.Mesh(geometry, material);
    this.scene.add(this.sphere);

    const light1 = new THREE.PointLight(0x00ffff, 2, 100);
    light1.position.set(5, 5, 5);
    this.scene.add(light1);

    const light2 = new THREE.PointLight(0xff00ff, 2, 100);
    light2.position.set(-5, -5, 5);
    this.scene.add(light2);

    const ambientLight = new THREE.AmbientLight(0x404040);
    this.scene.add(ambientLight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.sphere.rotation.x += 0.005;
    this.sphere.rotation.y += 0.01;
    this.composer.render();
  }

  onResize() {
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.composer.setSize(this.container.clientWidth, this.container.clientHeight);
  }

  updatePulse(intensity) {
    if (this.sphere) {
      const scale = 1 + intensity * 0.3;
      this.sphere.scale.set(scale, scale, scale);
      this.sphere.material.emissiveIntensity = 1 + intensity;
    }
  }
}
