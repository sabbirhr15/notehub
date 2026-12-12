// FR-10: Usage Limits and Point Spending  (Owner: Member 1)
// Route: /usage  (any logged-in user)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../../api/axios.js";
import PageHero from "../../components/PageHero.jsx";
import { formatDate } from "../../utils/format.js";
import "./usage.css";

function Meter({ label, box }) {
  const percent = Math.min(100, (box.used / box.limit) * 100);
  return (
    <div className="card">
      <strong>{label}</strong>
      <p className="usage-count">{box.remaining} free left</p>
      <div
        className="usage-bar"
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.min(box.used, box.limit)}
        aria-valuemin={0}
        aria-valuemax={box.limit}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className="muted">{box.used} downloads, {box.limit} free</p>
    </div>
  );
}

export default function UsagePage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/usage")
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err, "Could not load your usage.")));
  }, []);

  return (
    <div className="page-wide">
      <PageHero title="Download limits" subtitle="Free downloads reset every day and every month." />
      {error && <div className="alert alert-error">{error}</div>}
      {!data && !error && <p className="muted">Loading...</p>}

      {data && (
        <div className="split">
          <div className="split-main">
            <div className="usage-grid">
              <Meter label="Today" box={data.day} />
              <Meter label="This month" box={data.month} />
            </div>

            <div className={`alert ${data.nextIsFree || data.bonus > 0 ? "alert-success" : "alert-info"}`}>
              {data.nextIsFree
                ? "Your next download is free."
                : data.bonus > 0
                  ? "Your next download uses one of your bonus downloads."
                  : `Your next download costs ${data.cost} points.`}{" "}
              You have {data.balance} points
              {data.bonus > 0 ? ` and ${data.bonus} bonus ${data.bonus === 1 ? "download" : "downloads"}` : ""}.{" "}
              <Link to="/points">See point history</Link> or <Link to="/rewards">get more downloads in the Rewards shop</Link>.
            </div>
          </div>

          <aside className="split-side">
            <h2>Recent downloads</h2>
            {data.recent.length === 0 && <p className="muted empty-state">You have not downloaded anything yet.</p>}
            <div className="usage-list">
              {data.recent.map((item) => (
                <div key={item.id} className="usage-row">
                  <div>
                    <Link to={`/notes/${item.noteId}`}>{item.title}</Link>
                    <div className="muted">{formatDate(item.createdAt)}</div>
                  </div>
                  <span className={`badge ${item.charged ? "badge-pending" : "badge-approved"}`}>
                    {item.charged ? `-${item.charged} points` : item.usedBonus ? "Bonus" : item.counted ? "Free" : "Not counted"}
                  </span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
