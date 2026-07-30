import { Html, useProgress } from "@react-three/drei";

export default function Loader() {
  const { progress } = useProgress();

  return (
    <Html center>
      <div className="loader">
        <p>Chargement des modèles 3D…</p>
        <progress max={100} value={progress} />
        <span>{progress.toFixed(0)}%</span>
      </div>
    </Html>
  );
}
