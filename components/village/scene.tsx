"use client";
import { base } from "@/lib/base";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as T from "three";

type Props = { progress: RefObject<number>; onReady: () => void };
const ease = (x: number, a: number, b: number) =>
  T.MathUtils.smoothstep(x, a, b);
function surface() {
  const geometry = new T.PlaneGeometry(1.6, 1, 150, 100);
  const p = geometry.attributes.position;
  // Project the painting onto a receding road and raised foreground banks.
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    const depth =
      0.54 * ease(-y, 0.15, 0.55) +
      0.14 * ease(Math.abs(x), 0.42, 0.78) * ease(-y, -0.25, 0.28);
    p.setXYZ(i, x * (1 - depth), y * (1 - depth), depth);
  }
  return geometry;
}
const doorWidth = 97 / 338,
  doorHeight = 182 / 338,
  doorY = -13 / 338;
function World({ progress, onReady }: Props) {
  const [village, porch, studio] = useLoader(T.TextureLoader, [
    `${base}/village.webp`,
    `${base}/porch.webp`,
    `${base}/studio.webp`,
  ]);
  for (const texture of [village, porch, studio])
    texture.colorSpace = T.SRGBColorSpace;
  const landscape = useMemo(surface, []);
  const plaque = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext("2d")!,
      gold = ctx.createLinearGradient(0, 0, 256, 128);
    gold.addColorStop(0, "#977040");
    gold.addColorStop(0.55, "#ffdfa1");
    gold.addColorStop(1, "#977040");
    ctx.fillStyle = gold;
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = "#193c32";
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 5;
    ctx.strokeRect(8, 8, 240, 112);
    ctx.font = "bold 88px Georgia,serif";
    ctx.textAlign = "center";
    ctx.fillText("SM", 128, 94);
    const texture = new T.CanvasTexture(c);
    texture.colorSpace = T.SRGBColorSpace;
    return texture;
  }, []);
  const road = useRef<T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>>(null!);
  const house = useRef<T.Group>(null!),
    left = useRef<T.Group>(null!),
    right = useRef<T.Group>(null!),
    room = useRef<T.Mesh>(null!);
  const size = useThree((s) => s.size),
    aspect = size.width / size.height;
  const scale = Math.max(1, aspect / 1.6),
    wall = Math.max(1, aspect / 1.775);
  const ready = useRef(false);
  useFrame(({ camera, pointer }) => {
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
    const t = progress.current,
      walk = ease(t, 0, 0.49),
      enter = ease(t, 0.64, 1),
      open = ease(t, 0.5, 0.73);
    const zoom = 0.735 * walk;
    const sway = Math.sin(walk * Math.PI);
    camera.position.x =
      scale * (0.133 * walk - 0.055 * sway + pointer.x * 0.007 * (1 - walk));
    camera.position.y =
      scale *
      (Math.min(0.06, Math.max(0, (aspect - 1.6) * 0.26)) * (1 - walk) -
        0.09 * walk +
        0.006 * Math.sin(walk * 13) * sway +
        pointer.y * 0.005 * (1 - walk));
    camera.position.z = scale * (0.982 - zoom);
    road.current.visible = t < 0.49;
    road.current.material.opacity = 1 - ease(t, 0.34, 0.49);
    // Keep the house registered to the lens while travelling through the opening.
    const distance = 1 - 0.08 * ease(t, 0.34, 0.54) - 0.98 * enter;
    house.current.position.set(
      camera.position.x,
      camera.position.y - doorY * wall * enter,
      camera.position.z - distance,
    );
    house.current.visible = t > 0.33 && distance > 0;
    left.current.rotation.y = open * 1.53;
    right.current.rotation.y = -open * 1.53;
    room.current.position.set(
      camera.position.x,
      camera.position.y,
      camera.position.z - 2,
    );
    room.current.scale.setScalar(scale * (0.69 + 0.32 * enter) * 2);
    room.current.visible = t > 0.33;
  });
  return (
    <>
      <mesh ref={room}>
        <planeGeometry args={[1.6, 1]} />
        <meshBasicMaterial map={studio} />
      </mesh>
      <group ref={house} scale={wall}>
        <mesh>
          <planeGeometry args={[600 / 338, 1]} />
          <meshBasicMaterial
            map={porch}
            onBeforeCompile={(shader) => {
              shader.fragmentShader = shader.fragmentShader.replace(
                "#include <map_fragment>",
                `if(abs(vMapUv.x-.5)<.0806 && abs(vMapUv.y-.46154)<.269) discard;\n#include <map_fragment>`,
              );
            }}
          />
        </mesh>
        {[-1, 1].map((sign) => (
          <group
            key={sign}
            ref={sign === -1 ? left : right}
            position={[(sign * doorWidth) / 2, doorY, 0.001]}
          >
            {sign === -1 && (
              <mesh position={[doorWidth / 4, 0.084, 0.002]}>
                <planeGeometry args={[0.09, 0.045]} />
                <meshBasicMaterial map={plaque} />
              </mesh>
            )}
            <mesh position={[(-sign * doorWidth) / 4, 0, 0]}>
              <planeGeometry args={[doorWidth / 2 + 0.001, doorHeight]} />
              <meshBasicMaterial
                map={porch}
                side={T.DoubleSide}
                onBeforeCompile={(shader) => {
                  shader.vertexShader = shader.vertexShader.replace(
                    "#include <uv_vertex>",
                    `#include <uv_vertex>\nvMapUv=vec2(${sign === -1 ? "0.41917" : "0.5"}+uv.x*.08083,.19231+uv.y*.53846);`,
                  );
                }}
                customProgramCacheKey={() => `door${sign}`}
              />
            </mesh>
          </group>
        ))}
      </group>
      <mesh ref={road} geometry={landscape} scale={scale} renderOrder={5}>
        <meshBasicMaterial
          map={village}
          transparent
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}
export default function Scene(props: Props) {
  return (
    <Canvas
      dpr={[1, 1.65]}
      camera={{ fov: 53.13, near: 0.005, far: 10 }}
      flat
      gl={{ antialias: true, alpha: true }}
    >
      <World {...props} />
    </Canvas>
  );
}
