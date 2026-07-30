import { useRef } from "react";
import { useGLTF, useAnimations } from "@react-three/drei";

export default function AnimatedModel({
  path,
  position = [0, 0, 0],
  scale = 1,
  animationName = "Idle",
}) {
  const group = useRef();
  const { scene, animations } = useGLTF(path, true);
  const { actions } = useAnimations(animations, group);

  const handleClick = (event) => {
    event.stopPropagation();
    actions[animationName]?.reset().fadeIn(0.2).play();
  };

  return (
    <group ref={group} position={position} onClick={handleClick}>
      <primitive object={scene} scale={scale} />
    </group>
  );
}
