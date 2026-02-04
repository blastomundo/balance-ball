import RAPIER from '@dimforge/rapier3d-compat';

export class PhysicsWorld {
  constructor() {
    this.world = null;
    this.initialized = false;
  }

  async init() {
    await RAPIER.init();

    const gravity = { x: 0.0, y: -9.81, z: 0.0 };
    this.world = new RAPIER.World(gravity);
    this.initialized = true;

    return this;
  }

  step() {
    if (this.world) {
      this.world.step();
    }
  }

  createDynamicBody(position) {
    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(position.x, position.y, position.z);
    return this.world.createRigidBody(bodyDesc);
  }

  createKinematicBody(position) {
    const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
      .setTranslation(position.x, position.y, position.z);
    return this.world.createRigidBody(bodyDesc);
  }

  createBallCollider(body, radius, restitution = 0.7, friction = 0.4) {
    const colliderDesc = RAPIER.ColliderDesc.ball(radius)
      .setRestitution(restitution)
      .setFriction(friction);
    return this.world.createCollider(colliderDesc, body);
  }

  createTrimeshCollider(body, vertices, indices, restitution = 0.5, friction = 0.6) {
    const colliderDesc = RAPIER.ColliderDesc.trimesh(vertices, indices)
      .setRestitution(restitution)
      .setFriction(friction);
    return this.world.createCollider(colliderDesc, body);
  }

  get RAPIER() {
    return RAPIER;
  }
}
