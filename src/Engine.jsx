import { useEffect, useRef, useState } from "react";

// Side view of an inline-four. The crank turns around the horizontal axis, so pistons and pins only move vertically.
const CYLINDERS = [130, 257, 384, 511];
const FIRES_AT = [0, 540, 180, 360]; // crank degrees in the 720 degree cycle: firing order 1-3-4-2
const CRANK_Y = 492;
const THROW = 32;
const ROD = 104;
const HEAD_Y = 322;
const SLOWDOWN = 60;
const IDLE = 800;
const MAX = 5400; // at 1/60 speed this keeps flashes at three per second or fewer

const INPUTS = ["Speed", "Throttle", "Coolant", "Oxygen"].map((name, i) => ({ name, x: CYLINDERS[i], y: 44 }));
const HIDDEN = [70, 195, 320.5, 446, 571].map((x) => ({ x, y: 132 }));
const OUTPUTS = CYLINDERS.map((x) => ({ x, y: 222 }));
const weight = (a, b) => 0.12 + 0.2 * Math.abs(Math.sin(a * 2.3 + b * 1.7));

function pose(cycle) {
  const angle = (cycle * Math.PI) / 180;
  const pin = CRANK_Y - THROW * Math.cos(angle);
  const piston = CRANK_Y - THROW * Math.cos(angle) - Math.sqrt(ROD ** 2 - (THROW * Math.sin(angle)) ** 2);
  const stroke = Math.floor(cycle / 180); // 0 power, 1 exhaust, 2 intake, 3 compression
  const spark = cycle < 100 ? 1 - cycle / 100 : 0;
  return { pin, piston, stroke, spark };
}

const GAS = ["#ff7b33", "#6d777b", "#6fb3c9", "#6fb3c9"];
const GAS_OPACITY = [0.3, 0.35, 0.22, 0.5];

export default function Engine() {
  const root = useRef(null);
  const crank = useRef(40);
  const speed = useRef(1400);
  const [rpm, setRpm] = useState(1400);
  const [running, setRunning] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const find = (name) => [...root.current.querySelectorAll(`[data-part="${name}"]`)];
    const parts = {
      piston: find("piston"), rod: find("rod"), pin: find("pin"), web: find("web"), gas: find("gas"),
      spark: find("spark"), out: find("out"), wire: find("wire"),
      signals: OUTPUTS.map((_, i) => find(`signal-${i}`)),
    };
    const draw = () => {
      FIRES_AT.forEach((start, i) => {
        const { pin, piston, stroke, spark } = pose((crank.current - start + 720) % 720);
        parts.piston[i].setAttribute("transform", `translate(0 ${piston})`);
        parts.rod[i].setAttribute("y1", piston);
        parts.rod[i].setAttribute("y2", pin);
        parts.pin[i].setAttribute("cy", pin);
        parts.web[i].setAttribute("y", Math.min(pin, CRANK_Y) - 11);
        parts.web[i].setAttribute("height", Math.abs(pin - CRANK_Y) + 22);
        parts.gas[i].setAttribute("height", Math.max(0, piston - 22 - HEAD_Y));
        parts.gas[i].setAttribute("fill", GAS[stroke]);
        parts.gas[i].setAttribute("opacity", GAS_OPACITY[stroke] + spark * 0.65);
        parts.spark[i].setAttribute("opacity", spark);
        parts.out[i].setAttribute("fill", spark > 0.05 ? "#ff7b33" : "#20272b");
        parts.wire[i].setAttribute("stroke", spark > 0.05 ? "#ff7b33" : "#46525a");
        parts.signals[i].forEach((line) => line.setAttribute("opacity", spark * 0.9));
      });
    };
    draw();
    if (!running) return undefined;
    let frame;
    let last = performance.now();
    const tick = (now) => {
      const seconds = Math.min(now - last, 50) / 1000;
      last = now;
      crank.current = (crank.current + (speed.current / 60 / SLOWDOWN) * 360 * seconds) % 720;
      draw();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  const changeSpeed = (event) => {
    speed.current = Number(event.target.value);
    setRpm(speed.current);
  };

  return (
    <figure className="engine">
      <svg ref={root} viewBox="0 0 641 566" role="img"
        aria-label="Cross-section of a four-cylinder engine. A small neural network above it reads four sensors and fires the spark plugs in the order 1, 3, 4, 2.">
        <g strokeWidth="1.5">
          {INPUTS.map((a, i) => HIDDEN.map((b, j) => (
            <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#8fc4d4" opacity={weight(i, j)} />
          )))}
          {HIDDEN.map((a, i) => OUTPUTS.map((b, j) => (
            <g key={`${i}-${j}`}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#8fc4d4" opacity={weight(i + 3, j)} />
              <line data-part={`signal-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#ff7b33" strokeWidth="2" opacity="0" />
            </g>
          )))}
        </g>
        {INPUTS.map((n) => (
          <g key={n.name}>
            <text x={n.x} y="20" textAnchor="middle" className="engine-label">{n.name}</text>
            <circle cx={n.x} cy={n.y} r="9" fill="#8fc4d4" />
          </g>
        ))}
        {HIDDEN.map((n) => <circle key={n.x} cx={n.x} cy={n.y} r="9" fill="#20272b" stroke="#8fc4d4" strokeWidth="2" />)}

        <path d="M62 306h517a8 8 0 0 1 8 8v116l22 34v64a8 8 0 0 1-8 8H40a8 8 0 0 1-8-8v-64l22-34V314a8 8 0 0 1 8-8z" fill="#262e33" stroke="#46525a" strokeWidth="2" />
        <line x1="14" x2="627" y1={CRANK_Y} y2={CRANK_Y} stroke="#8c989d" strokeWidth="16" strokeLinecap="round" />

        {CYLINDERS.map((x, i) => (
          <g key={x}>
            <rect x={x - 47} y={HEAD_Y} width="94" height="124" fill="#15191c" stroke="#5b686f" strokeWidth="3" />
            <rect data-part="gas" x={x - 45} y={HEAD_Y} width="90" height="20" />
            <rect data-part="web" x={x - 27} width="15" rx="6" fill="#76838a" />
            <circle data-part="pin" cx={x} r="13" fill="#aab4b8" />
            <line data-part="rod" x1={x} x2={x} stroke="#aab4b8" strokeWidth="13" strokeLinecap="round" />
            <g data-part="piston">
              <rect x={x - 45} y="-22" width="90" height="42" rx="4" fill="#d5dadb" />
              <path d={`M${x - 45} -13h90M${x - 45} -6h90`} stroke="#4a555b" strokeWidth="2.5" />
              <circle cx={x} cy="4" r="6" fill="#5b686f" />
            </g>
            <line data-part="wire" x1={x} x2={x} y1="232" y2="290" strokeWidth="3" />
            <rect x={x - 7} y="282" width="14" height="30" rx="2" fill="#d5dadb" />
            <line x1={x} x2={x} y1="312" y2="328" stroke="#d5dadb" strokeWidth="4" />
            <circle data-part="spark" cx={x} cy="331" r="9" fill="#ffe1b8" opacity="0" />
            <circle data-part="out" cx={x} cy="222" r="13" stroke="#ff7b33" strokeWidth="2" />
            <text x={x} y="560" textAnchor="middle" className="engine-label">{i + 1}</text>
          </g>
        ))}
      </svg>
      <div className="engine-controls">
        <button type="button" onClick={() => setRunning(!running)}>{running ? "Stop engine" : "Start engine"}</button>
        <label>
          Throttle
          <input type="range" min={IDLE} max={MAX} step="100" value={rpm} onChange={changeSpeed} aria-valuetext={`${rpm} rpm`} />
        </label>
        <output>{rpm.toLocaleString("en-US")} rpm</output>
      </div>
      <figcaption>Illustration at 1/60 speed. Firing order 1-3-4-2.</figcaption>
    </figure>
  );
}
