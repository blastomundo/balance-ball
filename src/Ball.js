import * as THREE from 'three';

export class Ball {
  constructor(physicsWorld, scene, startY = 6) {
    this.physicsWorld = physicsWorld;
    this.scene = scene;

    this.radius = 0.1;
    this.startPosition = { x: 0, y: startY, z: 0 };

    this.mesh = null;
    this.body = null;

    this.lastVelY = 0;
    this.minBounceVelocity = 2.0;

    this.init();
  }

  init() {
    this.createMesh();
    this.createPhysicsBody();
  }

  createMesh() {
    const geometry = new THREE.SphereGeometry(this.radius, 32, 32);
    const material = new THREE.MeshStandardMaterial({
      color: 0xffdd00,
      metalness: 0.4,
      roughness: 0.3,
      emissive: 0xffaa00,
      emissiveIntensity: 0.3
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.position.set(
      this.startPosition.x,
      this.startPosition.y,
      this.startPosition.z
    );

    this.scene.add(this.mesh);
  }

  createPhysicsBody() {
    this.body = this.physicsWorld.createDynamicBody(this.startPosition);
    this.body.setLinearDamping(0.1);
    this.body.setAngularDamping(0.1);

    this.physicsWorld.createBallCollider(this.body, this.radius, 0.7, 0.5);
  }

  update() {
    if (this.body && this.mesh) {
      const position = this.body.translation();
      const rotation = this.body.rotation();

      this.mesh.position.set(position.x, position.y, position.z);
      this.mesh.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);

      this.ensureMinBounce();
    }
  }

  ensureMinBounce() {
    const vel = this.body.linvel();

    if (this.lastVelY < -0.5 && vel.y >= 0 && vel.y < this.minBounceVelocity) {
      this.body.setLinvel({ x: vel.x, y: this.minBounceVelocity, z: vel.z }, true);
    }

    this.lastVelY = vel.y;
  }

  reset() {
    if (this.body) {
      this.body.setTranslation(this.startPosition, true);
      this.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      this.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }
  }

  getPosition() {
    if (this.body) {
      return this.body.translation();
    }
    return this.startPosition;
  }

  hasFallen() {
    const position = this.getPosition();
    return position.y < -5;
  }
}
