
import { useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  Save,
  RotateCcw,
  Download,
  UserRound,
  Palette,
  Shirt,
  Eye,
  Scissors,
  Box,
  Image
} from "lucide-react";

const presets = {
  skin: ["#f5d6bd", "#e8b99a", "#c98f70", "#98664f", "#704638", "#ead2b4"],
  hair: ["#30231f", "#65412f", "#b58a54", "#e4d1a2", "#d66c76", "#8d75b5", "#e8e8e8"],
  eyes: ["#5b8f65", "#6488b9", "#8c6547", "#9b79b5", "#b58b55", "#555555"],
  outfit: ["#292238", "#75528c", "#9b536c", "#426b61", "#496d9b", "#d0ad82", "#eeeeee"]
};

const initialModel = {
  name: "New character model",
  style: "anime",
  skin: "#f5d6bd",
  hair: "#30231f",
  eyes: "#6488b9",
  outfit: "#75528c",
  hairStyle: "long",
  pose: "standing",
  expression: "happy",
  accessory: "none"
};

function ColorChoices({ label, value, colors, onChange }) {
  return (
    <section className="model-control-section">
      <h3>{label}</h3>
      <div className="model-color-list">
        {colors.map(color => (
          <button
            key={color}
            type="button"
            className={value === color ? "model-color selected" : "model-color"}
            style={{ backgroundColor: color }}
            onClick={() => onChange(color)}
            aria-label={`${label} ${color}`}
          />
        ))}
        <label className="model-custom-color" title="Custom color">
          <Palette size={17} />
          <input
            type="color"
            value={value}
            onChange={event => onChange(event.target.value)}
          />
        </label>
      </div>
    </section>
  );
}

function CharacterDrawing({ model }) {
  const hairShapes = {
    short: "M105 105 Q100 35 180 35 Q260 35 255 110 L240 100 Q225 70 180 76 Q130 70 118 110 Z",
    long: "M105 105 Q100 35 180 35 Q260 35 255 110 L260 290 L230 275 L220 120 Q180 85 140 120 L130 275 L100 290 Z",
    curly: "M105 110 Q85 40 125 55 Q130 20 165 40 Q190 10 215 45 Q255 25 260 90 L250 135 Q225 80 180 85 Q130 80 110 135 Z",
    bob: "M105 105 Q100 35 180 35 Q260 35 255 110 L245 185 Q215 165 220 110 Q180 80 140 110 Q145 165 115 185 Z",
    ponytail: "M105 105 Q100 35 180 35 Q260 35 255 110 L250 160 Q285 170 270 245 L245 220 L230 110 Q180 80 140 110 L130 155 Z"
  };

  const poseTransform = {
    standing: "",
    relaxed: "rotate(-5 180 260)",
    confident: "rotate(5 180 260)"
  };

  const eyeY = model.style === "cartoon" ? 140 : 145;
  const eyeRadius = model.style === "semi-realistic" ? 5 : 7;

  return (
    <svg
      className="character-model-svg"
      viewBox="0 0 360 440"
      role="img"
      aria-label="Character model preview"
    >
      <ellipse cx="180" cy="405" rx="90" ry="12" fill="#000000" opacity=".12" />

      <g transform={poseTransform[model.pose]}>
        {model.hairStyle === "long" && (
          <path
            d="M105 105 Q100 35 180 35 Q260 35 255 110 L260 290 L230 275 L220 120 Q180 85 140 120 L130 275 L100 290 Z"
            fill={model.hair}
          />
        )}

        {model.hairStyle === "ponytail" && (
          <ellipse cx="270" cy="180" rx="22" ry="75" fill={model.hair} />
        )}

        <path
          d="M145 260 L130 380 L170 380 L180 280 L190 380 L230 380 L215 260 Z"
          fill={model.outfit}
        />

        <path
          d="M145 250 L125 300 L95 280 L112 235 Q120 205 150 205 Z"
          fill={model.outfit}
        />
        <path
          d="M215 250 L235 300 L265 280 L248 235 Q240 205 210 205 Z"
          fill={model.outfit}
        />

        <path
          d="M155 190 L155 225 Q180 245 205 225 L205 190 Z"
          fill={model.skin}
        />

        <path
          d="M125 95 Q125 55 180 55 Q235 55 235 95 L225 175 Q215 205 180 210 Q145 205 135 175 Z"
          fill={model.skin}
        />

        <path
          d={hairShapes[model.hairStyle]}
          fill={model.hair}
        />

        {model.hairStyle === "short" && (
          <path d="M120 100 Q145 75 180 83 Q220 75 240 105 L225 125 Q180 95 135 125 Z" fill={model.hair} />
        )}

        {model.hairStyle === "bob" && (
          <path d="M105 105 Q100 35 180 35 Q260 35 255 110 L245 185 Q215 165 220 110 Q180 80 140 110 Q145 165 115 185 Z" fill={model.hair} />
        )}

        {model.hairStyle === "curly" && (
          <g fill={model.hair}>
            <circle cx="120" cy="85" r="20" />
            <circle cx="145" cy="55" r="20" />
            <circle cx="180" cy="45" r="22" />
            <circle cx="215" cy="55" r="20" />
            <circle cx="240" cy="85" r="20" />
          </g>
        )}

        <g fill={model.eyes}>
          <ellipse cx="155" cy={eyeY} rx={eyeRadius} ry={eyeRadius + 3} />
          <ellipse cx="205" cy={eyeY} rx={eyeRadius} ry={eyeRadius + 3} />
        </g>

        <path d="M180 145 L175 165 L182 167" fill="none" stroke="#805d50" strokeWidth="2" opacity=".5" />

        {model.expression === "happy" && (
          <path d="M165 180 Q180 195 195 180" fill="none" stroke="#8f5555" strokeWidth="3" strokeLinecap="round" />
        )}
        {model.expression === "neutral" && (
          <path d="M168 185 L192 185" stroke="#8f5555" strokeWidth="3" strokeLinecap="round" />
        )}
        {model.expression === "serious" && (
          <path d="M165 190 L195 180" stroke="#8f5555" strokeWidth="3" strokeLinecap="round" />
        )}

        {model.accessory === "glasses" && (
          <g fill="none" stroke="#493d4b" strokeWidth="3">
            <circle cx="155" cy="145" r="17" />
            <circle cx="205" cy="145" r="17" />
            <path d="M172 145 L188 145" />
          </g>
        )}

        {model.accessory === "crown" && (
          <path d="M145 50 L150 20 L170 40 L180 12 L192 40 L215 20 L218 55 Z" fill="#e7c56e" stroke="#a88643" strokeWidth="2" />
        )}

        {model.accessory === "earrings" && (
          <g fill="#e7c56e">
            <circle cx="127" cy="170" r="5" />
            <circle cx="233" cy="170" r="5" />
          </g>
        )}

        <path d="M145 380 L130 400 L175 400 L180 380 Z" fill="#292238" />
        <path d="M185 380 L190 400 L235 400 L215 380 Z" fill="#292238" />
      </g>
    </svg>
  );
}

function Character3D({ model }) {
  const isCartoon = model.style === "cartoon";

  return (
    <group position={[0, -0.15, 0]}>
      <mesh position={[0, 1.65, 0]} castShadow>
        <sphereGeometry args={[0.48, 32, 32]} />
        <meshStandardMaterial color={model.skin} roughness={0.75} />
      </mesh>

      <mesh position={[0, 1.7, 0.39]}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshStandardMaterial color={model.eyes} />
      </mesh>
      <mesh position={[0.19, 1.7, 0.35]}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshStandardMaterial color={model.eyes} />
      </mesh>

      <mesh position={[0, 2.08, 0]} castShadow>
        <sphereGeometry args={isCartoon ? [0.55, 32, 32] : [0.49, 32, 32]} />
        <meshStandardMaterial color={model.hair} roughness={0.8} />
      </mesh>

      <mesh position={[0, 0.85, 0]} castShadow>
        <capsuleGeometry args={[0.36, 0.65, 8, 20]} />
        <meshStandardMaterial color={model.outfit} roughness={0.7} />
      </mesh>

      <mesh position={[-0.52, 0.92, 0]} rotation={[0, 0, -0.25]} castShadow>
        <capsuleGeometry args={[0.12, 0.65, 8, 16]} />
        <meshStandardMaterial color={model.skin} />
      </mesh>
      <mesh position={[0.52, 0.92, 0]} rotation={[0, 0, 0.25]} castShadow>
        <capsuleGeometry args={[0.12, 0.65, 8, 16]} />
        <meshStandardMaterial color={model.skin} />
      </mesh>

      <mesh position={[-0.2, 0.05, 0]} castShadow>
        <capsuleGeometry args={[0.14, 0.8, 8, 16]} />
        <meshStandardMaterial color={model.outfit} />
      </mesh>
      <mesh position={[0.2, 0.05, 0]} castShadow>
        <capsuleGeometry args={[0.14, 0.8, 8, 16]} />
        <meshStandardMaterial color={model.outfit} />
      </mesh>
    </group>
  );
}

export default function CharacterModelStudio({ models = [], onSave = () => {} }) {
  const [model, setModel] = useState(initialModel);
  const [view, setView] = useState("2D");
  const [activeTab, setActiveTab] = useState("Appearance");
  const [savedMessage, setSavedMessage] = useState("");

  const update = (key, value) => {
    setModel(previous => ({ ...previous, [key]: value }));
    setSavedMessage("");
  };

  const tabs = [
    { id: "Appearance", icon: UserRound },
    { id: "Hair", icon: Scissors },
    { id: "Outfit", icon: Shirt },
    { id: "Face", icon: Eye }
  ];

  function saveModel() {
    const saved = {
      ...model,
      id: model.id || crypto.randomUUID(),
      updatedAt: new Date().toISOString()
    };

    onSave(saved);
    setModel(saved);
    setSavedMessage("Model saved successfully.");
  }

  function downloadPreview() {
    const svg = document.querySelector(".character-model-svg");
    if (!svg) return;

    const copy = svg.cloneNode(true);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const source = new XMLSerializer().serializeToString(copy);
    const blob = new Blob([source], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${model.name || "character-model"}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const modelCount = useMemo(() => models.length, [models]);

  return (
    <div className="character-model-studio">
      <div className="model-studio-heading">
        <div>
          <span className="eyebrow">CHARACTER CREATION</span>
          <h1>Character Model Studio</h1>
          <p>Build, customize and save reusable character models.</p>
        </div>

        <div className="model-studio-actions">
          <button className="secondary-button" onClick={() => setModel(initialModel)}>
            <RotateCcw size={16} /> Reset
          </button>
          <button className="primary-button" onClick={saveModel}>
            <Save size={16} /> Save model
          </button>
        </div>
      </div>

      <div className="model-name-row">
        <label>
          Model name
          <input
            value={model.name}
            onChange={event => update("name", event.target.value)}
            placeholder="My character model"
          />
        </label>
        <span>{modelCount} saved model(s)</span>
      </div>

      <div className="model-editor-layout">
        <aside className="model-editor-panel">
          <div className="model-tabs">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  className={activeTab === tab.id ? "model-tab active" : "model-tab"}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={16} />
                  {tab.id}
                </button>
              );
            })}
          </div>

          {activeTab === "Appearance" && (
            <>
              <section className="model-control-section">
                <h3>Art style</h3>
                <select value={model.style} onChange={event => update("style", event.target.value)}>
                  <option value="anime">Anime / Manga</option>
                  <option value="semi-realistic">Semi-realistic</option>
                  <option value="cartoon">Cartoon / Stylized</option>
                </select>
              </section>

              <ColorChoices
                label="Skin"
                value={model.skin}
                colors={presets.skin}
                onChange={value => update("skin", value)}
              />

              <section className="model-control-section">
                <h3>Pose</h3>
                <select value={model.pose} onChange={event => update("pose", event.target.value)}>
                  <option value="standing">Standing</option>
                  <option value="relaxed">Relaxed</option>
                  <option value="confident">Confident</option>
                </select>
              </section>
            </>
          )}

          {activeTab === "Hair" && (
            <>
              <ColorChoices
                label="Hair color"
                value={model.hair}
                colors={presets.hair}
                onChange={value => update("hair", value)}
              />
              <section className="model-control-section">
                <h3>Hairstyle</h3>
                <select value={model.hairStyle} onChange={event => update("hairStyle", event.target.value)}>
                  <option value="short">Short</option>
                  <option value="long">Long</option>
                  <option value="curly">Curly</option>
                  <option value="bob">Bob</option>
                  <option value="ponytail">Ponytail</option>
                </select>
              </section>
            </>
          )}

          {activeTab === "Outfit" && (
            <>
              <ColorChoices
                label="Outfit color"
                value={model.outfit}
                colors={presets.outfit}
                onChange={value => update("outfit", value)}
              />
              <section className="model-control-section">
                <h3>Accessory</h3>
                <select value={model.accessory} onChange={event => update("accessory", event.target.value)}>
                  <option value="none">None</option>
                  <option value="glasses">Glasses</option>
                  <option value="crown">Crown</option>
                  <option value="earrings">Earrings</option>
                </select>
              </section>
            </>
          )}

          {activeTab === "Face" && (
            <>
              <ColorChoices
                label="Eye color"
                value={model.eyes}
                colors={presets.eyes}
                onChange={value => update("eyes", value)}
              />
              <section className="model-control-section">
                <h3>Expression</h3>
                <select value={model.expression} onChange={event => update("expression", event.target.value)}>
                  <option value="happy">Happy</option>
                  <option value="neutral">Neutral</option>
                  <option value="serious">Serious</option>
                </select>
              </section>
            </>
          )}
        </aside>

        <section className="model-preview-area">
          <div className="model-preview-toolbar">
            <div className="model-view-switch">
              <button className={view === "2D" ? "active" : ""} onClick={() => setView("2D")}>
                <Image size={16} /> 2D
              </button>
              <button className={view === "3D" ? "active" : ""} onClick={() => setView("3D")}>
                <Box size={16} /> 3D
              </button>
            </div>

            {view === "2D" && (
              <button className="secondary-button" onClick={downloadPreview}>
                <Download size={15} /> Export SVG
              </button>
            )}
          </div>

          <div className="model-preview-canvas">
            {view === "2D" ? (
              <CharacterDrawing model={model} />
            ) : (
              <Canvas camera={{ position: [3, 2.5, 5], fov: 40 }} shadows>
                <color attach="background" args={["#25212e"]} />
                <ambientLight intensity={1.2} />
                <directionalLight position={[4, 6, 5]} intensity={2} castShadow />
                <Character3D model={model} />
                <OrbitControls enablePan enableZoom enableRotate minDistance={2} maxDistance={8} />
              </Canvas>
            )}
          </div>

          <div className="model-preview-footer">
            <span>{view} PREVIEW</span>
            <span>{view === "3D" ? "Drag to rotate · Scroll to zoom" : "Customizable 2D model"}</span>
          </div>

          {savedMessage && <p className="model-saved-message">{savedMessage}</p>}
        </section>
      </div>
    </div>
  );
}
