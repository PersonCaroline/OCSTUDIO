
import { useEffect, useRef, useState } from "react";
import {
  Download,
  Eraser,
  Pencil,
  RotateCcw,
  Trash2
} from "lucide-react";

const colors = [
  "#17151d",
  "#ffffff",
  "#e7c9a5",
  "#b58bd1",
  "#d889a4",
  "#8cae9c",
  "#8da9d6",
  "#d69a72",
  "#d9c46f",
  "#bd7777"
];

export default function Sketchpad() {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const lastPoint = useRef(null);

  const [color, setColor] = useState("#17151d");
  const [size, setSize] = useState(5);
  const [eraser, setEraser] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  function getPoint(event) {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  }

  function startDrawing(event) {
    const canvas = canvasRef.current;

    drawing.current = true;
    lastPoint.current = getPoint(event);

    canvas.setPointerCapture(event.pointerId);
  }

  function draw(event) {
    if (!drawing.current || !lastPoint.current) return;

    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const point = getPoint(event);

    context.beginPath();
    context.moveTo(lastPoint.current.x, lastPoint.current.y);
    context.lineTo(point.x, point.y);

    context.strokeStyle = eraser ? "#ffffff" : color;
    context.lineWidth = size;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.stroke();

    lastPoint.current = point;
  }

  function stopDrawing() {
    drawing.current = false;
    lastPoint.current = null;
  }

  function clearCanvas() {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }

  function undo() {
    alert("Undo history will be added in a future version.");
  }

  function download() {
    const canvas = canvasRef.current;
    const link = document.createElement("a");

    link.download = "ocstudio-sketch.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div className="workspace-page sketchpad-page">
      <div className="workspace-heading">
        <div>
          <span className="eyebrow">CREATIVE WORKSPACE</span>
          <h1>2D Sketchpad</h1>
          <p>Draw your characters, outfits and ideas.</p>
        </div>

        <button className="primary-button" onClick={download}>
          <Download size={17} />
          Export drawing
        </button>
      </div>

      <div className="sketch-toolbar">
        <div className="tool-group">
          <button
            className={!eraser ? "tool-button active" : "tool-button"}
            onClick={() => setEraser(false)}
            title="Pencil"
          >
            <Pencil size={18} />
          </button>

          <button
            className={eraser ? "tool-button active" : "tool-button"}
            onClick={() => setEraser(true)}
            title="Eraser"
          >
            <Eraser size={18} />
          </button>

          <button
            className="tool-button"
            onClick={undo}
            title="Undo"
          >
            <RotateCcw size={18} />
          </button>

          <button
            className="tool-button danger"
            onClick={clearCanvas}
            title="Clear canvas"
          >
            <Trash2 size={18} />
          </button>
        </div>

        <div className="color-group">
          {colors.map(item => (
            <button
              key={item}
              className={
                color === item && !eraser
                  ? "color-swatch selected"
                  : "color-swatch"
              }
              style={{ backgroundColor: item }}
              onClick={() => {
                setColor(item);
                setEraser(false);
              }}
              aria-label={`Choose ${item}`}
            />
          ))}
        </div>

        <label className="brush-size">
          Brush size
          <input
            type="range"
            min="1"
            max="40"
            value={size}
            onChange={event => setSize(Number(event.target.value))}
          />
          <span>{size}px</span>
        </label>
      </div>

      <div className="canvas-container">
        <canvas
          ref={canvasRef}
          width={1400}
          height={900}
          onPointerDown={startDrawing}
          onPointerMove={draw}
          onPointerUp={stopDrawing}
          onPointerCancel={stopDrawing}
          onLostPointerCapture={stopDrawing}
        />
      </div>

      <p className="canvas-tip">
        Tip: You can draw using your mouse, stylus or finger.
      </p>
    </div>
  );
}
