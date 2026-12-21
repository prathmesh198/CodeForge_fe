import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import {
  Play,
  Send,
  CheckCircle2,
  XCircle,
  Clock3,
  Database,
  BookOpen,
} from "lucide-react";

import { executeCode, getProblem } from "../api";

export default function Problem() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [problem, setProblem] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [language, setLanguage] = useState("java");
  const [code, setCode] = useState("");
  const [tab, setTab] = useState("testcase");
  const [result, setResult] = useState(null);
  const [loadingAction, setLoadingAction] = useState(null);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    let active = true;
    setProblem(null);
    setLoadError("");
    setResult(null);
    setTab("testcase");

    getProblem(id)
      .then((p) => {
        if (!active) return;
        setProblem(p);
      })
      .catch((e) => {
        if (!active) return;
        setLoadError(e.message || "Failed to load problem.");
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (problem) {
      setCode(problem.starter_code?.[language] || "");
    }
  }, [language, problem]);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const run = async (submit) => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (!problem) {
      return;
    }

    if (!code.trim()) {
      setTab("result");
      setResult({
        status: "Compilation Error",
        error: "Code cannot be empty.",
      });
      return;
    }

    setLoadingAction(submit ? "submit" : "run");
    setTab("result");
    setResult(null);

    try {
      const data = await executeCode({
        problem_id: problem.id,
        language,
        code,
        submit,
      });

      setResult(data);

      // ONLY successful SUBMIT goes to Solution page.
      if (submit && data.status === "Accepted") {
        redirectTimerRef.current = setTimeout(() => {
          navigate(`/solution/${problem.id}`, {
            state: {
              problem,
              code,
              language,
              result: data,
            },
          });
        }, 450);
      }
    } catch (e) {
      const message = e.message || "Execution failed.";
      setResult({
        status: "Error",
        message,
      });
      if (
        message.toLowerCase().includes("token") ||
        message.toLowerCase().includes("login")
      ) {
        navigate("/login");
      }
    } finally {
      setLoadingAction(null);
    }
  };

  if (loadError) {
    return (
      <main className="center-page section">
        <div className="glass-panel empty">
          <h2>{loadError}</h2>
          <Link className="gradient-btn" to="/problems">
            Back to Problems
          </Link>
        </div>
      </main>
    );
  }

  if (!problem) {
    return <div className="loading-screen">Loading problem...</div>;
  }

  const isBusy = loadingAction !== null;

  return (
    <main className="coding-page">
      {/* LEFT SIDE */}
      <section className="problem-description">
        <div className="breadcrumbs">
          <Link to="/problems">Problems</Link>
          <span>/</span>
          {problem.title}
        </div>

        <div className="problem-title-row">
          <div>
            <h1>
              {problem.id}. {problem.title}
            </h1>

            <span
              className={`difficulty ${String(
                problem.difficulty || "Easy"
              ).toLowerCase()}`}
            >
              {problem.difficulty || "Easy"}
            </span>
          </div>

          <div className="accept-rate">
            Topic
            <br />
            <b>{problem.topic || "DSA"}</b>
          </div>
        </div>

        <div className="description-card glass-panel">
          <h3>Description</h3>
          <p>{problem.description}</p>

          <h3>Examples</h3>
          {problem.examples?.map((x, i) => (
            <div className="example" key={i}>
              <b>Example {i + 1}</b>
              <pre>{x.input}</pre>
              <span>Output</span>
              <pre>{x.output}</pre>
              {x.explanation && <small>{x.explanation}</small>}
            </div>
          ))}

          <h3>Constraints</h3>
          <ul>
            {problem.constraints?.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* RIGHT SIDE */}
      <section className="editor-column">
        <div className="editor-top">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            disabled={isBusy}
          >
            <option value="java">Java</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
          </select>

          <button
            className="run-btn"
            onClick={() => run(false)}
            disabled={isBusy}
          >
            <Play size={15} />
            {loadingAction === "run" ? "Running..." : "Run"}
          </button>

          <button
            className="submit-btn"
            onClick={() => run(true)}
            disabled={isBusy}
          >
            <Send size={15} />
            {loadingAction === "submit" ? "Checking..." : "Submit"}
          </button>
        </div>

        <div className="monaco-wrap">
          <Editor
            height="58vh"
            language={language === "cpp" ? "cpp" : language}
            theme="vs-dark"
            value={code}
            onChange={(v) => setCode(v ?? "")}
            options={{
              fontSize: 14,
              minimap: { enabled: false },
              automaticLayout: true,
              padding: { top: 16 },
              scrollBeyondLastLine: false,
            }}
          />
        </div>

        <div className="result-box">
          <div className="result-tabs">
            <button
              className={tab === "testcase" ? "active" : ""}
              onClick={() => setTab("testcase")}
            >
              <BookOpen size={15} />
              Testcase
            </button>

            <button
              className={tab === "result" ? "active" : ""}
              onClick={() => setTab("result")}
            >
              Test Result
            </button>
          </div>

          {tab === "testcase" && (
            <div className="testcase-row">
              {problem.test_cases?.map((t, i) => (
                <div className="test-case" key={i}>
                  <b>Test {i + 1}</b>
                  <span>Input</span>
                  <code>{t.input}</code>
                  <span>Expected</span>
                  <code>{t.expected_output}</code>
                </div>
              ))}
            </div>
          )}

          {tab === "result" && (
            <div className="result-content">
              {!result && (
                <p>
                  {isBusy
                    ? "Executing your code..."
                    : "Run your code to see the result."}
                </p>
              )}

              {result && (
                <>
                  <h2
                    className={
                      result.status === "Accepted"
                        ? "success-text"
                        : "error-text"
                    }
                  >
                    {result.status === "Accepted" ? (
                      <CheckCircle2 />
                    ) : (
                      <XCircle />
                    )}
                    {result.status}
                  </h2>

                  {result.message && <p>{result.message}</p>}

                  {result.passed_tests !== undefined && (
                    <div className="metrics">
                      <div>
                        <CheckCircle2 />
                        <b>
                          {result.passed_tests}/{result.total_tests}
                        </b>
                        <span>Tests Passed</span>
                      </div>

                      <div>
                        <Clock3 />
                        <b>{result.runtime_ms ?? "—"} ms</b>
                        <span>Runtime</span>
                      </div>

                      <div>
                        <Database />
                        <b>{result.memory_kb ?? "—"} KB</b>
                        <span>Memory</span>
                      </div>
                    </div>
                  )}

                  {result.error && (
                    <pre className="error-box">{result.error}</pre>
                  )}

                  {result.actual_output !== undefined && (
                    <div className="io-grid">
                      <div>
                        <span>Output</span>
                        <pre>{result.actual_output}</pre>
                      </div>

                      <div>
                        <span>Expected</span>
                        <pre>{result.expected_output}</pre>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
