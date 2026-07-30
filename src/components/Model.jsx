import { useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";

function prepareMesh(mesh, castShadow) {
  mesh.receiveShadow = true;
  mesh.castShadow = castShadow;

  const materials = Array.isArray(mesh.material)
    ? mesh.material
    : [mesh.material];

  materials.forEach((material) => {
    if (!material) return;

    const isEmissive =
      material.emissive &&
      material.emissive.r + material.emissive.g + material.emissive.b > 0.01;

    if (isEmissive) {
      material.toneMapped = false;
      mesh.castShadow = false;
    }

    if (material.transparent) {
      material.depthWrite = material.opacity >= 1;
    }
  });
}

export default function Model({
  path,
  position = [0, 0, 0],
  scale = 1,
  rotationY = 0,
  clone = true,
  castShadow = true,
  rootRef,
}) {
  const { scene } = useGLTF(path, true);

  const model = useMemo(() => {
    const root = clone ? scene.clone(true) : scene;

    root.traverse((child) => {
      if (child.isMesh) {
        prepareMesh(child, castShadow);
      }
    });

    return root;
  }, [scene, clone, castShadow]);

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={[0, THREE.MathUtils.degToRad(rotationY), 0]}
    >
      <primitive object={model} scale={scale} />
    </group>
  );
}
