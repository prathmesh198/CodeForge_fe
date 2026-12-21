import { useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { CheckCircle2, Trophy, Clock3, Database, ArrowRight } from "lucide-react";
import anime from "animejs";

export default function SubmissionResult() {
  const location = useLocation();
  const result = location.state?.result;

  useEffect(() => {
    anime({ targets: ".success-card", scale: [0.94, 1], opacity: [0, 1], duration: 700, easing: "easeOutExpo" });
    anime({ targets: ".confetti", translateY: [-30, 30], rotate: [-10, 10], direction: "alternate", loop: true, duration: 1400, delay: anime.stagger(100), easing: "easeInOutSine" });
  }, []);

  const testsLabel =
    result?.passed_tests !== undefined && result?.total_tests !== undefined
      ? `${result.passed_tests}/${result.total_tests}`
      : "—";

  return (
    <main className="center-page section">
      <div className="success-card glass-panel">
        <div className="confetti-row">
          <span className="confetti">✦</span>
          <span className="confetti">◆</span>
          <span className="confetti">✦</span>
        </div>
        <div className="trophy"><Trophy size={42} /></div>
        <h1>{result?.status || "Submission Summary"}</h1>
        <p>{result?.status === "Accepted" ? "Great job! Your solution is correct." : "Submit a problem to see your detailed results."}</p>

        <div className="metrics large">
          <div><CheckCircle2 /><b>{testsLabel}</b><span>Tests Passed</span></div>
          <div><Clock3 /><b>{result?.runtime_ms ?? "—"} ms</b><span>Runtime</span></div>
          <div><Database /><b>{result?.memory_kb ?? "—"} KB</b><span>Memory</span></div>
        </div>

        <div className="success-actions">
          <Link className="gradient-btn" to="/problems">Try Another Problem <ArrowRight size={17} /></Link>
          <Link className="outline-btn" to="/profile">View Profile</Link>
        </div>
      </div>
    </main>
  );
}
