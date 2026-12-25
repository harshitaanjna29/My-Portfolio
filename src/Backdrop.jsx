import { useEffect, useRef, useState } from "react";

/** The 3D scene behind the page. It loads after the text and is only decoration. */
export default function Backdrop({ scene }) {
  const canvas = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let stop;
    let gone = false;
    import("./scene/scene").then(({ startScene }) => {
      if (gone) return;
      stop = startScene(canvas.current, scene);
      setReady(true);
    }).catch((error) => console.warn("The 3D background is not available:", error.message));
    return () => { gone = true; stop?.(); };
  }, [scene]);

  return <canvas ref={canvas} className={ready ? "backdrop ready" : "backdrop"} aria-hidden="true" />;
}
