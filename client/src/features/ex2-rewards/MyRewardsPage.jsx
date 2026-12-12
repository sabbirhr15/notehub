// Extra feature: Rewards Shop  (Owner: Member 1)
// Route: /my-rewards  (any logged-in user). What I bought and where it stands.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../../api/axios.js";
import PageHero from "../../components/PageHero.jsx";
import { formatDate } from "../../utils/format.js";
import "./rewards.css";

const TYPE_LABELS = {
  download_pack: "Extra downloads",
  link: "Study link",
  gift: "Gift",
  badge: "Profile badge",
};

const STATUS_LABELS = { completed: "Done", pending: "Pending", delivered: "Delivered", cancelled: "Cancelled" };
const STATUS_CLASS = { completed: "approved", delivered: "approved", pending: "pending", cancelled: "declined" };

export default function MyRewardsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/rewards/mine")
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err, "Could not load your rewards.")));
  }, []);

  return (
    <div className="page-wide">
      <PageHero title="My rewards" subtitle="Everything you bought with your points." />
      {error && <div className="alert alert-error">{error}</div>}
      {!data && !error && <p className="muted">Loading...</p>}

      {data && (
        <div className="split">
          <div className="split-main">
            {data.redemptions.length === 0 && (
              <p className="muted empty-state">
                You have not bought anything yet. <Link to="/rewards">Open the Rewards shop</Link>
              </p>
            )}
            <div className="reward-history">
              {data.redemptions.map((item) => (
                <article key={item.id} className="card reward-item">
                  <div className="reward-top">
                    <span className="badge badge-kind">{TYPE_LABELS[item.type]}</span>
                    <span className={`badge badge-${STATUS_CLASS[item.status]}`}>{STATUS_LABELS[item.status]}</span>
                    <span className="muted">{formatDate(item.createdAt)}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="muted">
                    {item.cost} points
                    {item.type === "download_pack" ? ` | ${item.downloads} bonus downloads` : ""}
                    {item.type === "gift" && item.contact ? ` | Contact: ${item.contact}` : ""}
                  </p>
                  {item.link && (
                    <a href={item.link} target="_blank" rel="noreferrer">
                      Open the link
                    </a>
                  )}
                  {item.status === "pending" && <p className="muted">Waiting for the admin to give you the gift.</p>}
                  {item.status === "cancelled" && <p className="muted">The admin could not give this gift, so your points were returned.</p>}
                  {item.type === "badge" && <span className="profile-badge">{item.badgeTitle}</span>}
                </article>
              ))}
            </div>
          </div>

          <aside className="split-side">
            <div className="card reward-wallet">
              <span className="muted">Your points</span>
              <strong className="reward-balance">{data.balance}</strong>
              <span>
                {data.bonusDownloads} bonus {data.bonusDownloads === 1 ? "download" : "downloads"} left
              </span>
              <div className="btn-row">
                <Link to="/rewards">Rewards shop</Link>
                <Link to="/usage">Download limits</Link>
              </div>
            </div>
            <div className="card">
              <strong>My badges</strong>
              {data.badges.length === 0 ? (
                <p className="muted">No badges yet.</p>
              ) : (
                <div className="profile-badges">
                  {data.badges.map((title) => (
                    <span key={title} className="profile-badge">{title}</span>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
