// Extra feature: Leaderboard  (Owner: Member 1)
// Route: /leaderboard  (any logged-in user). Ranked by points earned, not by balance.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../../api/axios.js";
import Avatar from "../../components/Avatar.jsx";
import PageHero from "../../components/PageHero.jsx";
import "./leaderboard.css";

const TABS = [
  { key: "all", label: "All time" },
  { key: "month", label: "This month" },
  { key: "week", label: "This week" },
];
const MEDALS = { 1: "1st", 2: "2nd", 3: "3rd" };

export default function LeaderboardPage() {
  const [period, setPeriod] = useState("all");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setError("");
    setData(null);
    api
      .get("/api/leaderboard", { params: { period } })
      .then((res) => !cancelled && setData(res.data))
      .catch((err) => !cancelled && setError(errorMessage(err, "Could not load the leaderboard.")));
    return () => {
      cancelled = true;
    };
  }, [period]);

  return (
    <div className="page-wide">
      <PageHero title="Leaderboard" subtitle="The students who earned the most points by sharing good notes." />
      {error && <div className="alert alert-error">{error}</div>}

      <div className="split">
        <div className="split-main">
          <div className="tabs" role="tablist">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                role="tab"
                aria-selected={period === tab.key}
                className={period === tab.key ? "active" : ""}
                onClick={() => setPeriod(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {!data && !error && <p className="muted">Loading...</p>}
          {data && data.entries.length === 0 && (
            <p className="muted empty-state">Nobody has earned points {period === "all" ? "yet" : "in this period"}.</p>
          )}

          {data && data.entries.length > 0 && (
            <ol className="lb-list">
              {data.entries.map((entry) => (
                <li key={entry.id} className={`lb-row ${entry.isMe ? "lb-me" : ""} ${entry.rank <= 3 ? `lb-top lb-top-${entry.rank}` : ""}`}>
                  <span className="lb-rank">{MEDALS[entry.rank] || entry.rank}</span>
                  <Avatar user={entry} size={42} />
                  <div className="lb-who">
                    <Link to={`/users/${entry.id}`}>{entry.name}</Link>
                    <span className="muted">
                      {entry.role !== "member" ? `${entry.role} | ` : ""}
                      {entry.notes} {entry.notes === 1 ? "note" : "notes"} | {entry.likes} {entry.likes === 1 ? "like" : "likes"}
                    </span>
                    {entry.badges.length > 0 && (
                      <span className="lb-badges">
                        {entry.badges.map((title) => (
                          <span key={title} className="profile-badge">{title}</span>
                        ))}
                      </span>
                    )}
                  </div>
                  <strong className="lb-points">{entry.points}<small> pts</small></strong>
                </li>
              ))}
            </ol>
          )}
        </div>

        <aside className="split-side">
          {data && (
            <div className="card lb-mine">
              <span className="muted">Your rank</span>
              {data.me ? (
                <>
                  <strong className="lb-mine-rank">#{data.me.rank}</strong>
                  <span>{data.me.points} points earned</span>
                </>
              ) : (
                <>
                  <strong className="lb-mine-rank">-</strong>
                  <span>You have not earned points {period === "all" ? "yet" : "in this period"}.</span>
                </>
              )}
            </div>
          )}
          <div className="card lb-rules">
            <strong>How ranking works</strong>
            <ul>
              <li>Only points you earn count: approved notes, likes, downloads and approved reviews.</li>
              <li>Spending points in the shop or on downloads never lowers your rank.</li>
              <li>The week starts on Saturday. Dates follow Bangladesh time.</li>
              <li>Same points means same rank.</li>
            </ul>
            <Link to="/points">See how to earn points</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
