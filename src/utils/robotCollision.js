import * as THREE from "three";
import {
  computeBoundsTree,
  disposeBoundsTree,
  acceleratedRaycast,
} from "three-mesh-bvh";

THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;

const _raycaster = new THREE.Raycaster();
const _origin = new THREE.Vector3();
const _direction = new THREE.Vector3();
const _target = new THREE.Vector3();
const _resolved = new THREE.Vector3();
const _meshBox = new THREE.Box3();
const _segmentBox = new THREE.Box3();

const RAY_HEIGHTS = [0.04, 0.1];

function isPathBlocked(meshes, from, to, radius) {
  _direction.subVectors(to, from);
  const distance = _direction.length();
  if (distance < 1e-6) return false;

  _direction.normalize();
  _raycaster.far = distance + radius;

  _segmentBox
    .makeEmpty()
    .expandByPoint(from)
    .expandByPoint(to)
    .expandByScalar(radius + 0.05);

  for (const height of RAY_HEIGHTS) {
    _origin.set(from.x, from.y + height, from.z);
    _raycaster.set(_origin, _direction);

    for (const mesh of meshes) {
      if (mesh.geometry?.boundingBox) {
        _meshBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
        if (!_segmentBox.intersectsBox(_meshBox)) continue;
      }

      const hits = _raycaster.intersectObject(mesh, false);
      if (hits.length > 0 && hits[0].distance < distance + radius) {
        return true;
      }
    }
  }

  return false;
}

function clampToBounds(position, bounds, radius) {
  if (!bounds) return position;

  position.x = THREE.MathUtils.clamp(
    position.x,
    bounds.min.x + radius,
    bounds.max.x - radius,
  );
  position.z = THREE.MathUtils.clamp(
    position.z,
    bounds.min.z + radius,
    bounds.max.z - radius,
  );

  return position;
}

export function resolveRobotMovement(collision, from, to, radius) {
  if (!collision?.meshes?.length) return _resolved.copy(to);

  const { meshes, bounds } = collision;

  _target.copy(to);
  clampToBounds(_target, bounds, radius);

  if (!isPathBlocked(meshes, from, _target, radius)) {
    return _resolved.copy(_target);
  }

  _target.set(to.x, from.y, from.z);
  clampToBounds(_target, bounds, radius);
  if (!isPathBlocked(meshes, from, _target, radius)) {
    return _resolved.copy(_target);
  }

  _target.set(from.x, from.y, to.z);
  clampToBounds(_target, bounds, radius);
  if (!isPathBlocked(meshes, from, _target, radius)) {
    return _resolved.copy(_target);
  }

  return _resolved.copy(from);
}

export function buildLabCollision(root, margin = 0.03) {
  const meshes = [];
  root.updateMatrixWorld(true);

  root.traverse((child) => {
    if (!child.isMesh || !child.geometry) return;

    if (!child.geometry.boundsTree) {
      child.geometry.computeBoundsTree();
    }
    if (!child.geometry.boundingBox) {
      child.geometry.computeBoundingBox();
    }

    meshes.push(child);
  });

  const bounds = new THREE.Box3().setFromObject(root);
  bounds.min.x += margin;
  bounds.min.z += margin;
  bounds.max.x -= margin;
  bounds.max.z -= margin;

  return { meshes, bounds };
}

export function disposeLabCollision(collision) {
  if (!collision?.meshes) return;

  collision.meshes.forEach((mesh) => {
    mesh.geometry?.disposeBoundsTree?.();
  });
}
