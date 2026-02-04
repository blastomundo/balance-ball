import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class Platform {
  constructor(physicsWorld, scene) {
    this.physicsWorld = physicsWorld;
    this.scene = scene;

    this.mesh = null;
    this.body = null;
    this.collider = null;

    this.currentTiltX = 0;
    this.currentTiltZ = 0;
    this.targetTiltX = 0;
    this.targetTiltZ = 0;

    this.maxTilt = Math.PI / 12;
    this.tiltSmoothing = 0.15;
  }

  async load(modelPath) {
    const loader = new GLTFLoader();

    return new Promise((resolve, reject) => {
      loader.load(
        modelPath,
        (gltf) => {
          this.mesh = gltf.scene;

          const box = new THREE.Box3().setFromObject(this.mesh);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());

          console.log('Platform original size:', size);
          console.log('Platform original center:', center);

          const targetSize = 6;
          const maxDim = Math.max(size.x, size.y, size.z);
          const scale = targetSize / maxDim;

          this.mesh.scale.setScalar(scale);

          this.mesh.updateMatrixWorld(true);
          const newBox = new THREE.Box3().setFromObject(this.mesh);
          const newCenter = newBox.getCenter(new THREE.Vector3());
          const newSize = newBox.getSize(new THREE.Vector3());

          this.mesh.position.x = -newCenter.x;
          this.mesh.position.z = -newCenter.z;
          this.mesh.position.y = -newBox.min.y;

          this.mesh.updateMatrixWorld(true);
          const finalBox = new THREE.Box3().setFromObject(this.mesh);
          this.headTopY = finalBox.max.y;

          console.log('Platform scaled by:', scale);
          console.log('Platform size after scale:', newSize);
          console.log('Head top Y position:', this.headTopY);

          this.mesh.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;

              if (child.material) {
                child.material.metalness = 0.2;
                child.material.roughness = 0.7;
              }
            }
          });

          this.scene.add(this.mesh);
          this.createPhysicsBody();
          resolve(this);
        },
        undefined,
        reject
      );
    });
  }

  createPhysicsBody() {
    this.body = this.physicsWorld.createKinematicBody({ x: 0, y: 0, z: 0 });

    const allVertices = [];
    const allIndices = [];
    let vertexOffset = 0;

    this.mesh.updateMatrixWorld(true);

    this.mesh.traverse((child) => {
      if (child.isMesh) {
        const geometry = child.geometry;
        const positionAttribute = geometry.getAttribute('position');

        const worldMatrix = child.matrixWorld;
        const vertex = new THREE.Vector3();

        for (let i = 0; i < positionAttribute.count; i++) {
          vertex.fromBufferAttribute(positionAttribute, i);
          vertex.applyMatrix4(worldMatrix);
          allVertices.push(vertex.x, vertex.y, vertex.z);
        }

        if (geometry.index) {
          for (let i = 0; i < geometry.index.count; i++) {
            allIndices.push(geometry.index.array[i] + vertexOffset);
          }
        } else {
          for (let i = 0; i < positionAttribute.count; i++) {
            allIndices.push(i + vertexOffset);
          }
        }

        vertexOffset += positionAttribute.count;
      }
    });

    if (allVertices.length > 0) {
      const vertices = new Float32Array(allVertices);
      const indices = new Uint32Array(allIndices);

      this.collider = this.physicsWorld.createTrimeshCollider(
        this.body,
        vertices,
        indices,
        0.7,
        0.5
      );
    }
  }

  setTargetTilt(x, z) {
    this.targetTiltX = Math.max(-this.maxTilt, Math.min(this.maxTilt, x));
    this.targetTiltZ = Math.max(-this.maxTilt, Math.min(this.maxTilt, z));
  }

  resetTilt() {
    this.targetTiltX = 0;
    this.targetTiltZ = 0;
  }

  update() {
    this.currentTiltX += (this.targetTiltX - this.currentTiltX) * this.tiltSmoothing;
    this.currentTiltZ += (this.targetTiltZ - this.currentTiltZ) * this.tiltSmoothing;

    if (this.body) {
      const euler = new THREE.Euler(this.currentTiltX, 0, this.currentTiltZ, 'XYZ');
      const quaternion = new THREE.Quaternion().setFromEuler(euler);

      this.body.setNextKinematicRotation({
        x: quaternion.x,
        y: quaternion.y,
        z: quaternion.z,
        w: quaternion.w
      });
    }

    if (this.mesh) {
      this.mesh.rotation.x = this.currentTiltX;
      this.mesh.rotation.z = this.currentTiltZ;
    }
  }
}
