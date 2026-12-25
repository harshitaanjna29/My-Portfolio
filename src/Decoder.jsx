import { useEffect, useState } from "react";
import log from "./demo-log.json";

const ROWS = log.requests.filter((row, i, all) => row.res && row.res.size <= 20 && row.outcome !== "unsolicited"
  && !row.plain.startsWith("Stored data") && all.findIndex((other) => other.plain === row.plain) === i);
const VISIBLE = 4;

/** Shows raw answers of the demo log being turned into sentences, one after the other. */
export default function Decoder({ paused }) {
  const [step, setStep] = useState(VISIBLE - 1);
  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => setStep((value) => value + 1), 2600);
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <ol className="decoder" aria-label="Examples of decoded answers">
      {Array.from({ length: VISIBLE }, (_, i) => step - i).map((number) => {
        const row = ROWS[number % ROWS.length];
        return (
          <li key={number} className={`is-${row.severity}`}>
            <code>{row.res.raw}</code>
            <p>{row.plain}</p>
          </li>
        );
      })}
    </ol>
  );
}
