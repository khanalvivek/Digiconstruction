import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class CameraManager {
  constructor(renderer, domElement) {
    this.domElement = domElement;
    this.renderer = renderer;

    const aspect = domElement.clientWidth / domElement.clientHeight || 1.5;
    this.camera = new THREE.PerspectiveCamera(34, aspect, 0.3, 1200);
    this.camera.up.set(0, 0, 1);

    this.defaultTarget = new THREE.Vector3(90.0, 68.0, 10.5);
    this.defaultPosition = new THREE.Vector3(14.0, -44.0, 78.0);
    this.camera.position.copy(this.defaultPosition);

    this.controls = new OrbitControls(this.camera, renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.screenSpacePanning = true;
    this.controls.minDistance = 4.0;
    this.controls.maxDistance = 650.0;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.01;
    this.controls.target.copy(this.defaultTarget);

    this.isTransitioning = false;
    this.targetPosition = new THREE.Vector3();
    this.targetLookAt = new THREE.Vector3();
  }

  update() {
    if (this.isTransitioning) {
      this.camera.position.lerp(this.targetPosition, 0.08);
      this.controls.target.lerp(this.targetLookAt, 0.08);
      if (this.camera.position.distanceTo(this.targetPosition) < 0.1 &&
          this.controls.target.distanceTo(this.targetLookAt) < 0.1) {
        this.camera.position.copy(this.targetPosition);
        this.controls.target.copy(this.targetLookAt);
        this.isTransitioning = false;
      }
    }
    this.controls.update();
  }

  resize(width, height) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  setView(presetName) {
    const target = new THREE.Vector3(90.0, 70.0, 12.0);
    let pos;
    switch (presetName) {
      case 'iso': pos = new THREE.Vector3(-15.0, -35.0, 75.0); break;
      case 'front': pos = new THREE.Vector3(90.0, -65.0, 22.0); break;
      case 'side': pos = new THREE.Vector3(-45.0, 70.0, 22.0); break;
      case 'plan': pos = new THREE.Vector3(90.0, 69.9, 195.0); break;
      default: pos = this.defaultPosition.clone();
    }
    this.animateTo(pos, target);
  }

  focusOn(position, distance = 14) {
    const offset = new THREE.Vector3(-distance * 0.7, -distance * 0.8, distance * 0.5);
    this.animateTo(position.clone().add(offset), position);
  }

  focusStorey(targetZ) {
    const target = new THREE.Vector3(90.0, 70.0, targetZ);
    this.animateTo(new THREE.Vector3(5.0, -15.0, targetZ + 38.0), target);
  }

  animateTo(newPosition, newTarget) {
    this.targetPosition.copy(newPosition);
    this.targetLookAt.copy(newTarget);
    this.isTransitioning = true;
  }

  rotateLeft(deg = 15) { this.orbitHorizontal((deg * Math.PI) / 180); }
  rotateRight(deg = 15) { this.orbitHorizontal((-deg * Math.PI) / 180); }
  orbitHorizontal(deltaRad) {
    const offset = this.camera.position.clone().sub(this.controls.target);
    const radius = Math.hypot(offset.x, offset.y);
    const angle = Math.atan2(offset.y, offset.x) + deltaRad;
    offset.x = radius * Math.cos(angle);
    offset.y = radius * Math.sin(angle);
    this.animateTo(this.controls.target.clone().add(offset), this.controls.target);
  }
  tiltUp() {
    const offset = this.camera.position.clone().sub(this.controls.target);
    offset.z = Math.min(offset.z + 6.0, 120.0);
    this.animateTo(this.controls.target.clone().add(offset), this.controls.target);
  }
  tiltDown() {
    const offset = this.camera.position.clone().sub(this.controls.target);
    offset.z = Math.max(offset.z - 6.0, 2.0);
    this.animateTo(this.controls.target.clone().add(offset), this.controls.target);
  }
  zoomIn() {
    const offset = this.camera.position.clone().sub(this.controls.target);
    if (offset.length() > 6) this.animateTo(this.controls.target.clone().add(offset.multiplyScalar(0.8)), this.controls.target);
  }
  zoomOut() {
    const offset = this.camera.position.clone().sub(this.controls.target);
    if (offset.length() < 600) this.animateTo(this.controls.target.clone().add(offset.multiplyScalar(1.25)), this.controls.target);
  }
}