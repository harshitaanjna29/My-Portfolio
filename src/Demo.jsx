import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import log from "./demo-log.json";

const REQUESTS = "Requests and responses";
const FLAGGED = new Set(["warning", "error"]);

export default function Demo({ onClose }) {
  const dialog = useRef(null);
  const [topic, setTopic] = useState(REQUESTS);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    document.body.classList.add("no-scroll");
    return () => {
      document.body.classList.remove("no-scroll");
      element.close();
    };
  }, []);

  const table = log.overview.find((item) => item.title === topic);

  return (
    <dialog ref={dialog} className="demo" aria-labelledby="demo-title" onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <header className="demo-bar">
        <h2 id="demo-title">UDS Trace Analyzer</h2>
        <p>Real program output for an invented log, replayed in your browser</p>
        <button type="button" onClick={onClose}>Close demo</button>
      </header>
      <div className="demo-body">
        <nav className="demo-topics" aria-label="Demo topics">
          {[REQUESTS, ...log.overview.map((item) => item.title)].map((title) => (
            <button key={title} type="button" aria-current={title === topic ? "page" : undefined} onClick={() => setTopic(title)}>
              {title}
            </button>
          ))}
        </nav>
        <div className="demo-main">
          {table ? <TopicTable table={table} /> : <Requests />}
        </div>
      </div>
    </dialog>
  );
}

function TopicTable({ table }) {
  return (
    <div className="table-scroll" tabIndex="0" role="region" aria-label={table.title}>
      <table>
        <thead>
          <tr>{table.columns.map((name, i) => <th key={name} scope="col" className={table.numeric[i] ? "number" : undefined}>{name}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r}>
              {row.cells.map((cell, i) => (
                <td key={i} className={[table.numeric[i] && "number", i === table.status && `is-${row.severity}`].filter(Boolean).join(" ") || undefined}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Requests() {
  const [text, setText] = useState("");
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [selected, setSelected] = useState(3);

  const shown = useMemo(() => {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    return log.requests.map((row, id) => ({ ...row, id })).filter((row) => {
      const all = `${row.service} ${row.request} ${row.response} ${row.problems} ${row.plain}`.toLowerCase();
      return (!onlyFlagged || FLAGGED.has(row.severity)) && words.every((word) => all.includes(word));
    });
  }, [text, onlyFlagged]);
  const current = shown.find((row) => row.id === selected) ?? shown[0];

  return (
    <>
      <div className="demo-filters">
        <input type="search" value={text} onChange={(event) => setText(event.target.value)}
          placeholder="Search, for example VIN or refused" aria-label="Search requests and responses" />
        <label><input type="checkbox" checked={onlyFlagged} onChange={(event) => setOnlyFlagged(event.target.checked)} /> Failed or flagged only</label>
        <span role="status">{shown.length} of {log.requests.length}</span>
      </div>
      <div className="table-scroll requests" tabIndex="0" role="region" aria-label="Requests and responses">
        <table>
          <thead>
            <tr><th scope="col" className="number wide-only">Time (s)</th><th scope="col">Service</th><th scope="col">In plain English</th><th scope="col">Outcome</th><th scope="col" className="number wide-only">ms</th></tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.id} className={row === current ? "selected" : undefined} onClick={() => setSelected(row.id)}>
                <td className="number wide-only">{row.time.toFixed(3)}</td>
                <td><button type="button" aria-pressed={row === current} onClick={() => setSelected(row.id)}><Breakable text={row.service} /></button></td>
                <td>{row.plain}</td>
                <td className={`is-${row.severity}`}>{row.outcome}</td>
                <td className="number wide-only">{row.ms?.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <p className="empty">Nothing matches. Try F190 or clear the filter.</p>}
      </div>
      {current && <Details row={current} />}
    </>
  );
}

/** Lets long names such as DiagnosticSessionControl wrap between their words. */
function Breakable({ text }) {
  return text.split(/(?<=[a-z])(?=[A-Z])/).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>);
}

function Details({ row }) {
  return (
    <section className="details" aria-label="Selected request">
      <div>
        <h3>{row.service}</h3>
        <p className="plain">{row.plain}</p>
        {row.problems.split("\n").filter(Boolean).map((problem) => <p key={problem} className="problem">{problem}</p>)}
        <Message title="Request" message={row.req} />
        <Message title="Response" message={row.res} />
      </div>
      <div>
        <h3>Raw CAN frames</h3>
        <ol className="frames">
          {row.frames.map(([id, data], i) => <li key={i}><span>{id}</span> {data}</li>)}
        </ol>
        {row.frameCount > row.frames.length && <p>and {row.frameCount - row.frames.length} more</p>}
      </div>
    </section>
  );
}

function Message({ title, message }) {
  if (!message) return null;
  return (
    <dl>
      <dt>{title}</dt><dd className="bytes">{message.raw}</dd>
      {message.fields.map(([name, value], i) => <div key={i}><dt>{name}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}
