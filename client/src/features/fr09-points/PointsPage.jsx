// FR-9: Points Earning and History  (Owner: Member 3)
// Route: /points  (any logged-in user)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../../api/axios.js";
import PageHero from "../../components/PageHero.jsx";
import { formatDate } from "../../utils/format.js";
import "./points.css";

const REASONS = {
  note_approved: "Your note was approved",
  like_received: "Someone liked your note",
  download_received: "Someone downloaded your note",
  review_approved: "Your review was approved",
  download_charge: "Download after the free limit",
  admin_adjustment: "Changed by admin",
  reward_redeemed: "Bought in the Rewards shop",
  reward_refund: "Reward refunded",
};

export default function PointsPage() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setError("");
    api
      .get("/api/points", { params: { page } })
      .then((res) => !cancelled && setData(res.data))
      .catch((err) => !cancelled && setError(errorMessage(err, "Could not load your points.")));
    return () => {
      cancelled = true;
    };
  }, [page]);

  return (
    <div className="page-wide">
      <PageHero title="My points" subtitle="Share good notes and reviews to earn points." />
      {error && <div className="alert alert-error">{error}</div>}
      {!data && !error && <p className="muted">Loading...</p>}

      {data && (
        <div className="split">
          <div className="split-main">
            <div className="points-stats">
              <div className="card"><span>Balance</span><strong>{data.balance}</strong></div>
              <div className="card"><span>Total earned</span><strong>{data.earned}</strong></div>
              <div className="card"><span>Total spent</span><strong>{data.spent}</strong></div>
            </div>

            <div className="card points-rules">
              <strong>How points work</strong>
              <ul>
                <li>Note approved: +{data.rules.noteApproved}</li>
                <li>Like received: +{data.rules.likeReceived}</li>
                <li>Download received (once per user): +{data.rules.downloadReceived}</li>
                <li>Review approved: +{data.rules.reviewApproved}</li>
                <li>
                  Download after the <Link to="/usage">free limit</Link>: -{data.rules.downloadCost}
                </li>
              </ul>
            </div>
          </div>

          <aside className="split-side">
            <h2>History</h2>
            {data.transactions.length === 0 && <p className="muted empty-state">No points yet.</p>}
            <div className="points-list">
              {data.transactions.map((item) => (
                <div key={item.id} className="points-row">
                  <div>
                    <strong>{REASONS[item.reason] || item.reason}</strong>
                    <div className="muted">
                      {item.noteId && <Link to={`/notes/${item.noteId}`}>{item.noteTitle}</Link>}
                      {item.noteId ? " | " : ""}
                      {formatDate(item.createdAt)}
                    </div>
                  </div>
                  <div className="points-amount">
                    <strong className={item.amount > 0 ? "points-plus" : "points-minus"}>
                      {item.amount > 0 ? `+${item.amount}` : item.amount}
                    </strong>
                    <span className="muted">Balance {item.balanceAfter}</span>
                  </div>
                </div>
              ))}
            </div>

            {data.pages > 1 && (
              <div className="pagination">
                <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                <span>Page {data.page} of {data.pages}</span>
                <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
