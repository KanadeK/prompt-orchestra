import { mermaid, receiptJson, workflowJson } from "../core/export";
import { examples } from "../examples";
import { useOrchestraStore } from "./orchestraStore";
import "./app.css";

function download(name: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
export function App() {
  const { workflow, inputs, receipt, running, error, choose, setInput, run } =
    useOrchestraStore();
  return (
    <main>
      <header>
        <div>
          <p className="eyebrow">LOCAL-FIRST AGENT WORKFLOWS</p>
          <h1>Prompt Orchestra</h1>
          <p className="subtitle">
            Compose prompts as a readable timeline—then simulate, price, replay,
            and export every decision.
          </p>
        </div>
        <button
          className="primary"
          onClick={() => void run()}
          disabled={running}
        >
          {running ? "Running…" : "Run simulation"}
        </button>
      </header>
      <section className="toolbar" aria-label="Workflow controls">
        <label>
          Sample{" "}
          <select
            aria-label="Sample workflow"
            value={workflow.id}
            onChange={(event) => choose(event.target.value)}
          >
            {examples.map((example) => (
              <option key={example.id} value={example.id}>
                {example.title}
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={() =>
            download(`${workflow.id}.json`, workflowJson(workflow))
          }
        >
          Export workflow
        </button>
        <button
          onClick={() => download(`${workflow.id}.mmd`, mermaid(workflow))}
        >
          Export Mermaid
        </button>
        {receipt && (
          <button
            onClick={() =>
              download(`${workflow.id}-receipt.json`, receiptJson(receipt))
            }
          >
            Export receipt
          </button>
        )}
      </section>
      <section className="grid">
        <aside>
          <h2>Inputs</h2>
          {Object.keys(workflow.inputs).map((key) => (
            <label key={key} className="input">
              <span>{key}</span>
              <input
                aria-label={key}
                value={inputs[key] ?? ""}
                onChange={(event) => setInput(key, event.target.value)}
              />
            </label>
          ))}
          <h2>Workflow</h2>
          <p>{workflow.description}</p>
          <dl>
            <dt>Steps</dt>
            <dd>{workflow.steps.length}</dd>
            <dt>Provider</dt>
            <dd>Deterministic mock</dd>
          </dl>
        </aside>
        <section className="timeline" aria-label="Timeline">
          <div className="section-heading">
            <div>
              <p className="eyebrow">TIMELINE SCORE</p>
              <h2>{workflow.title}</h2>
            </div>
            {receipt && (
              <span className="cost">
                ${receipt.totalCostUsd.toFixed(4)} est.
              </span>
            )}
          </div>
          {workflow.steps.map((step, index) => {
            const event = receipt?.events.find(
              (item) => item.stepId === step.id,
            );
            return (
              <article
                className={`step ${event?.status ?? "pending"}`}
                key={step.id}
              >
                <span className="beat">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>
                    {step.mode === "parallel"
                      ? "Parallel voice"
                      : step.dependsOn?.length
                        ? `After ${step.dependsOn.join(", ")}`
                        : "Opening voice"}
                  </p>
                </div>
                <span className="state">{event?.status ?? "ready"}</span>
                {event?.output && (
                  <code>
                    {String((event.output as { summary?: string }).summary)}
                  </code>
                )}
                {event?.error && <code className="error">{event.error}</code>}
              </article>
            );
          })}
        </section>
      </section>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {receipt && (
        <section className="receipt">
          <h2>Replay receipt</h2>
          <p>
            {receipt.events.length} events · finished {receipt.finishedAt} ·
            stored locally in IndexedDB.
          </p>
          <pre>{receiptJson(receipt)}</pre>
        </section>
      )}
    </main>
  );
}
