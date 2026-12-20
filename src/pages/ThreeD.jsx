
import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import { Box, Circle, RotateCcw, Sparkles } from "lucide-react";

function Model({ shape, color }) {
  return (
    <mesh castShadow receiveShadow>
      {shape === "sphere" && <sphereGeometry args={[1, 48, 48]} />}
      {shape === "cube" && <boxGeometry args={[1.5, 1.5, 1.5]} />}
      {shape === "cone" && <coneGeometry args={[1, 2, 48]} />}
      {shape === "torus" && <torusGeometry args={[0.8, 0.3, 24, 80]} />}
      {shape === "cylinder" && (
        <cylinderGeometry args={[0.7, 0.7, 1.8, 48]} />
      )}

      <meshStandardMaterial
        color={color}
        roughness={0.45}
        metalness={0.15}
      />
    </mesh>
  );
}

export default function ThreeD() {
  const [shape, setShape] = useState("sphere");
  const [color, setColor] = useState("#b58bd1");

  const shapes = [
    { id: "sphere", label: "Sphere" },
    { id: "cube", label: "Cube" },
    { id: "cone", label: "Cone" },
    { id: "cylinder", label: "Cylinder" },
    { id: "torus", label: "Torus" }
  ];

  const palette = [
    "#b58bd1",
    "#e7c9a5",
    "#d889a4",
    "#8cae9c",
    "#8da9d6",
    "#d69a72",
    "#ffffff",
    "#292238"
  ];

  return (
    <div className="workspace-page">
      <div className="workspace-heading">
        <div>
          <span className="eyebrow">CREATIVE WORKSPACE</span>
          <h1>3D Studio</h1>
          <p>Explore shapes and build the foundations of your models.</p>
        </div>

        <button
          className="secondary-button"
          onClick={() => {
            setShape("sphere");
            setColor("#b58bd1");
          }}
        >
          <RotateCcw size={17} />
          Reset
        </button>
      </div>

      <div className="studio-3d-layout">
        <aside className="studio-panel">
          <h3>Geometry</h3>

          <div className="shape-options">
            {shapes.map(item => (
              <button
                key={item.id}
                className={
                  shape === item.id
                    ? "shape-option active"
                    : "shape-option"
                }
                onClick={() => setShape(item.id)}
              >
                <Box size={17} />
                {item.label}
              </button>
            ))}
          </div>

          <div className="panel-divider" />

          <h3>Material color</h3>

          <div className="material-palette">
            {palette.map(item => (
              <button
                key={item}
                className={
                  color === item
                    ? "material-swatch selected"
                    : "material-swatch"
                }
                style={{ backgroundColor: item }}
                onClick={() => setColor(item)}
                aria-label={`Choose ${item}`}
              />
            ))}
          </div>

          <div className="panel-divider" />

          <p className="panel-note">
            <Sparkles size={16} />
            More modeling tools will be added in future versions.
          </p>
        </aside>

        <div className="three-canvas">
          <Canvas camera={{ position: [4, 3, 5], fov: 45 }} shadows>
            <color attach="background" args={["#17151d"]} />

            <ambientLight intensity={0.8} />

            <directionalLight
              position={[5, 6, 5]}
              intensity={2}
              castShadow
            />

            <Model shape={shape} color={color} />

            <OrbitControls
              enablePan
              enableZoom
              enableRotate
              minDistance={2}
              maxDistance={12}
            />

            <Environment preset="studio" />
          </Canvas>

          <div className="three-caption">
            <span>3D VIEWPORT</span>
            <span>Drag to rotate · Scroll to zoom</span>
          </div>
        </div>
      </div>
    </div>
  );
}
