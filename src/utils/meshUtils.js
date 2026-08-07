export function prepareMesh(mesh, castShadow) {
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
