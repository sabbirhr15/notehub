// Extra feature: Rewards Shop  (Owner: Member 1). Extends FR-10: spend points on rewards.
// Route: /rewards  (any logged-in user)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../../api/axios.js";
import { useAuth } from "../../context/AuthContext.jsx";
import PageHero from "../../components/PageHero.jsx";
import UserBadge from "../../components/UserBadge.jsx";
import "./rewards.css";

const TYPE_LABELS = {
  download_pack: "Extra downloads",
  link: "Study link",
  gift: "Gift",
  badge: "Profile badge",
};

function detailOf(reward) {
  if (reward.type === "download_pack") return `Adds ${reward.downloads} bonus ${reward.downloads === 1 ? "download" : "downloads"}`;
  if (reward.type === "badge") return `Shows the ${reward.badgeTitle} icon on your photo and name`;
  if (reward.type === "link") return "The link opens after you buy it";
  return "The admin gives it to you by hand";
}

export default function RewardsPage() {
  const { user, updateUser } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null); // { type, text, link }
  const [busyId, setBusyId] = useState("");
  const [giftFor, setGiftFor] = useState(null); // reward id whose contact form is open
  const [contact, setContact] = useState("");

  function load() {
    return api
      .get("/api/rewards")
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err, "Could not load the shop.")));
  }

  useEffect(() => {
    load();
  }, []);

  async function redeem(reward, contactText) {
    setNotice(null);
    setBusyId(reward.id);
    try {
      const { data: result } = await api.post(`/api/rewards/${reward.id}/redeem`, { contact: contactText });
      updateUser(reward.type === "badge" ? { pointsBalance: result.balance, badgeLevel: reward.badgeLevel } : { pointsBalance: result.balance });
      setGiftFor(null);
      setContact("");
      setNotice({
        type: "success",
        text:
          reward.type === "gift"
            ? `Request sent. The admin will give you "${reward.title}" soon. You can follow it in My rewards.`
            : `You got "${reward.title}".`,
        link: result.redemption.link,
      });
      await load();
    } catch (err) {
      setNotice({ type: "error", text: errorMessage(err) });
    } finally {
      setBusyId("");
    }
  }

  function handleBuy(reward) {
    if (reward.type === "gift") {
      setGiftFor(giftFor === reward.id ? null : reward.id);
      setContact("");
      return;
    }
    if (window.confirm(`Spend ${reward.cost} points on "${reward.title}"?`)) redeem(reward);
  }

  return (
    <div className="page-wide">
      <PageHero title="Rewards shop" subtitle="Spend the points you earned on extra downloads, study links, gifts and badges." />
      {error && <div className="alert alert-error">{error}</div>}
      {notice && (
        <div className={`alert alert-${notice.type}`}>
          {notice.text}{" "}
          {notice.link && (
            <a href={notice.link} target="_blank" rel="noreferrer">
              Open the link
            </a>
          )}
        </div>
      )}
      {!data && !error && <p className="muted">Loading...</p>}

      {data && (
        <div className="split">
          <div className="split-main">
            {data.rewards.length === 0 && <p className="muted empty-state">The shop is empty right now. Please check again later.</p>}
            <div className="reward-grid">
              {data.rewards.map((reward) => {
                const cannotAfford = data.balance < reward.cost;
                const unavailable = reward.soldOut || reward.owned || !!reward.lockedBy;
                return (
                  <article key={reward.id} className="card reward-card">
                    <div className="reward-top">
                      <span className="badge badge-kind">{TYPE_LABELS[reward.type]}</span>
                      {reward.stockLeft !== null && !reward.soldOut && <span className="muted">{reward.stockLeft} left</span>}
                    </div>
                    <h3 className={reward.type === "badge" ? "reward-title-badge" : ""}>
                      {reward.type === "badge" && <UserBadge level={reward.badgeLevel} size={34} />}
                      {reward.title}
                    </h3>
                    {reward.description && <p>{reward.description}</p>}
                    <p className="muted reward-detail">{detailOf(reward)}</p>
                    <div className="reward-bottom">
                      <strong className="reward-cost">{reward.cost}<small> points</small></strong>
                      <button
                        className="btn-primary"
                        disabled={unavailable || cannotAfford || busyId === reward.id}
                        onClick={() => handleBuy(reward)}
                      >
                        {reward.owned ? "You have it" : reward.soldOut ? "Sold out" : reward.lockedBy ? `Buy ${reward.lockedBy} first` : cannotAfford ? "Not enough points" : busyId === reward.id ? "Please wait..." : "Redeem"}
                      </button>
                    </div>
                    {giftFor === reward.id && (
                      <form
                        className="form reward-gift-form"
                        onSubmit={(event) => {
                          event.preventDefault();
                          redeem(reward, contact);
                        }}
                      >
                        <div className="form-group">
                          <label htmlFor={`contact-${reward.id}`}>Your phone number or email</label>
                          <input id={`contact-${reward.id}`} type="text" value={contact} maxLength={100} onChange={(event) => setContact(event.target.value)} />
                          <span className="form-hint">So the admin can give you the gift. Costs {reward.cost} points.</span>
                        </div>
                        <div className="btn-row">
                          <button type="submit" className="btn-primary" disabled={busyId === reward.id}>Confirm</button>
                          <button type="button" onClick={() => setGiftFor(null)}>Cancel</button>
                        </div>
                      </form>
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="split-side">
            <div className="card reward-wallet">
              <span className="muted">Your points</span>
              <strong className="reward-balance">{data.balance}</strong>
              <span>
                {data.bonusDownloads} bonus {data.bonusDownloads === 1 ? "download" : "downloads"}
              </span>
              <div className="btn-row">
                <Link to="/my-rewards">My rewards</Link>
                <Link to="/points">Point history</Link>
              </div>
            </div>
            <div className="card reward-rules">
              <strong>How it works</strong>
              <ul>
                <li>Bonus downloads are used after your free daily or monthly downloads, before any points are charged.</li>
                <li>Badges are bought in order, from Rookie up to Maestro. Your highest badge shows on your photo.</li>
                <li>Badges and study links can be bought once.</li>
                <li>Gifts are given by hand. If a gift cannot be given, your points come back.</li>
              </ul>
              <Link to="/usage">See my download limits</Link>
            </div>
            {user && user.role === "admin" && (
              <div className="card">
                <strong>Admin</strong>
                <p className="muted">Add rewards and handle gift requests.</p>
                <Link to="/admin/rewards">Manage rewards</Link>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
