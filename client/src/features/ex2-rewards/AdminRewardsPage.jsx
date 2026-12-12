// Extra feature: Rewards Shop  (Owner: Member 1)
// Route: /admin/rewards  (admin only). Add and edit rewards, and handle gift requests.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../../api/axios.js";
import PageHero from "../../components/PageHero.jsx";
import UserBadge from "../../components/UserBadge.jsx";
import { BADGE_NAMES, refreshBadges, useBadges } from "../../utils/badges.js";
import { shrinkIcon } from "../../utils/image.js";
import { formatDate } from "../../utils/format.js";
import "./rewards.css";

const TYPE_LABELS = {
  download_pack: "Extra downloads",
  link: "Study link",
  gift: "Gift",
  badge: "Profile badge",
};

const EMPTY = { type: "download_pack", title: "", description: "", cost: "", stock: "", downloads: "5", link: "", badgeLevel: "", active: true };

export default function AdminRewardsPage() {
  const [tab, setTab] = useState("rewards");
  const [rewards, setRewards] = useState([]);
  const [gifts, setGifts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  function loadAll() {
    return Promise.all([api.get("/api/rewards/admin/all"), api.get("/api/rewards/admin/redemptions", { params: { type: "gift" } })])
      .then(([r, g]) => {
        setRewards(r.data.rewards);
        setGifts(g.data.redemptions);
      })
      .catch((err) => setMessage({ type: "error", text: errorMessage(err, "Could not load the shop data.") }));
  }

  useEffect(() => {
    loadAll();
  }, []);

  function setField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function startEdit(reward) {
    setEditingId(reward.id);
    setMessage(null);
    setForm({
      type: reward.type,
      title: reward.title,
      description: reward.description || "",
      cost: String(reward.cost),
      stock: reward.stock === -1 ? "" : String(reward.stock),
      downloads: String(reward.downloads || 5),
      link: reward.link || "",
      badgeLevel: reward.badgeLevel ? String(reward.badgeLevel) : "",
      active: reward.active,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function handleSave(event) {
    event.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      if (editingId) await api.put(`/api/rewards/admin/${editingId}`, form);
      else await api.post("/api/rewards/admin", form);
      setMessage({ type: "success", text: editingId ? "Reward updated." : "Reward added." });
      resetForm();
      await loadAll();
    } catch (err) {
      setMessage({ type: "error", text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  async function seedBadges() {
    setMessage(null);
    try {
      const { data } = await api.post("/api/rewards/admin/badges/seed");
      setMessage({ type: "success", text: data.added ? `${data.added} standard badges added to the shop.` : "All 5 standard badges are already in the shop." });
      await loadAll();
    } catch (err) {
      setMessage({ type: "error", text: errorMessage(err) });
    }
  }

  async function toggleActive(reward) {
    setMessage(null);
    try {
      await api.put(`/api/rewards/admin/${reward.id}`, { ...reward, cost: reward.cost, stock: reward.stock === -1 ? "" : reward.stock, active: !reward.active });
      await loadAll();
    } catch (err) {
      setMessage({ type: "error", text: errorMessage(err) });
    }
  }

  async function decide(item, status) {
    const text = status === "cancelled" ? `Cancel this gift and return ${item.cost} points to ${item.user ? item.user.name : "the user"}?` : "Mark this gift as delivered?";
    if (!window.confirm(text)) return;
    setMessage(null);
    try {
      await api.patch(`/api/rewards/admin/redemptions/${item.id}`, { status });
      await loadAll();
    } catch (err) {
      setMessage({ type: "error", text: errorMessage(err) });
    }
  }

  const pending = gifts.filter((item) => item.status === "pending").length;

  return (
    <div className="page-wide">
      <PageHero title="Manage rewards" subtitle="Add rewards for the shop and give out gifts." />
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <div className="split">
        <div className="split-main">
          <div className="tabs">
            <button className={tab === "rewards" ? "active" : ""} onClick={() => setTab("rewards")}>Rewards ({rewards.length})</button>
            <button className={tab === "gifts" ? "active" : ""} onClick={() => setTab("gifts")}>Gift requests{pending ? ` (${pending} waiting)` : ""}</button>
          </div>

          {tab === "rewards" && (
            <div className="reward-history">
              <BadgeIcons onSeed={seedBadges} setMessage={setMessage} />
              {rewards.length === 0 && <p className="muted empty-state">No rewards yet. Add the first one on the right.</p>}
              {rewards.map((reward) => (
                <article key={reward.id} className={`card reward-item ${reward.active ? "" : "reward-off"}`}>
                  <div className="reward-top">
                    <span className="badge badge-kind">{TYPE_LABELS[reward.type]}</span>
                    <span className={`badge badge-${reward.active ? "approved" : "declined"}`}>{reward.active ? "On sale" : "Hidden"}</span>
                    <span className="muted">{reward.stock === -1 ? "Unlimited" : `${reward.stock} left`}</span>
                  </div>
                  <h3>{reward.title}</h3>
                  <p className="muted">
                    {reward.cost} points
                    {reward.type === "download_pack" ? ` | ${reward.downloads} downloads` : ""}
                    {reward.type === "badge" ? (reward.badgeLevel ? ` | badge level ${reward.badgeLevel}: ${reward.badgeTitle}` : " | old badge: open Edit and choose a level") : ""}
                    {reward.type === "link" ? ` | ${reward.link}` : ""}
                  </p>
                  <div className="btn-row">
                    <button onClick={() => startEdit(reward)}>Edit</button>
                    <button onClick={() => toggleActive(reward)}>{reward.active ? "Hide" : "Show"}</button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {tab === "gifts" && (
            <div className="reward-history">
              {gifts.length === 0 && <p className="muted empty-state">Nobody asked for a gift yet.</p>}
              {gifts.map((item) => (
                <article key={item.id} className="card reward-item">
                  <div className="reward-top">
                    <span className={`badge badge-${item.status === "pending" ? "pending" : item.status === "delivered" ? "approved" : "declined"}`}>{item.status}</span>
                    <span className="muted">{formatDate(item.createdAt)}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="muted">
                    {item.user ? <Link to={`/users/${item.user.id}`}>{item.user.name}</Link> : "Unknown user"}
                    {item.user ? ` (${item.user.email})` : ""} | {item.cost} points
                  </p>
                  <p>Contact: <strong>{item.contact}</strong></p>
                  {item.status === "pending" && (
                    <div className="btn-row">
                      <button className="btn-primary" onClick={() => decide(item, "delivered")}>Mark delivered</button>
                      <button className="btn-danger" onClick={() => decide(item, "cancelled")}>Cancel and return points</button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="split-side">
          <form className="form card" onSubmit={handleSave}>
            <h2>{editingId ? "Edit reward" : "Add a reward"}</h2>

            <div className="form-group">
              <label htmlFor="rw-type">Type</label>
              <select id="rw-type" value={form.type} disabled={!!editingId} onChange={(event) => setField("type", event.target.value)}>
                {Object.entries(TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="rw-title">Title</label>
              <input id="rw-title" type="text" value={form.title} maxLength={80} onChange={(event) => setField("title", event.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="rw-desc">Description (optional)</label>
              <textarea id="rw-desc" value={form.description} maxLength={300} onChange={(event) => setField("description", event.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="rw-cost">Cost in points</label>
              <input id="rw-cost" type="number" min="1" value={form.cost} onChange={(event) => setField("cost", event.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="rw-stock">Stock (leave empty for unlimited)</label>
              <input id="rw-stock" type="number" min="0" value={form.stock} onChange={(event) => setField("stock", event.target.value)} />
            </div>

            {form.type === "download_pack" && (
              <div className="form-group">
                <label htmlFor="rw-downloads">Bonus downloads</label>
                <input id="rw-downloads" type="number" min="1" max="100" value={form.downloads} onChange={(event) => setField("downloads", event.target.value)} />
              </div>
            )}
            {form.type === "link" && (
              <div className="form-group">
                <label htmlFor="rw-link">Link (shown only after buying)</label>
                <input id="rw-link" type="text" value={form.link} placeholder="https://..." onChange={(event) => setField("link", event.target.value)} />
              </div>
            )}
            {form.type === "badge" && (
              <div className="form-group">
                <label htmlFor="rw-badge">Badge level</label>
                <select id="rw-badge" value={form.badgeLevel} onChange={(event) => setField("badgeLevel", event.target.value)}>
                  <option value="">Choose a level</option>
                  {BADGE_NAMES.map((name, index) => (
                    <option key={name} value={index + 1}>{index + 1}. {name}</option>
                  ))}
                </select>
                <span className="form-hint">Badges are bought in order, level 1 first. The name comes from the level.</span>
              </div>
            )}
            {form.type === "gift" && <span className="form-hint">The user gives a phone number or email. You give the gift by hand, then mark it delivered.</span>}

            <label className="reward-check">
              <input type="checkbox" checked={form.active} onChange={(event) => setField("active", event.target.checked)} />
              On sale
            </label>

            <div className="btn-row">
              <button type="submit" className="btn-primary" disabled={busy}>{busy ? "Saving..." : editingId ? "Save changes" : "Add reward"}</button>
              {editingId && <button type="button" onClick={resetForm}>Cancel</button>}
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
}

// The 5 badge pictures. The admin can upload a picture for each level, or go back to the built-in icon.
function BadgeIcons({ onSeed, setMessage }) {
  const badges = useBadges();
  const [busyLevel, setBusyLevel] = useState(0);

  async function upload(level, file) {
    if (!file) return;
    setMessage(null);
    setBusyLevel(level);
    try {
      const small = await shrinkIcon(file);
      const body = new FormData();
      body.append("icon", small, "icon.png");
      await api.put(`/api/rewards/admin/badges/${level}/icon`, body);
      await refreshBadges();
      setMessage({ type: "success", text: "Badge picture saved." });
    } catch (err) {
      setMessage({ type: "error", text: errorMessage(err, "Could not use this picture. Try a PNG, JPG or WEBP image.") });
    } finally {
      setBusyLevel(0);
    }
  }

  async function reset(level) {
    setMessage(null);
    setBusyLevel(level);
    try {
      await api.delete(`/api/rewards/admin/badges/${level}/icon`);
      await refreshBadges();
      setMessage({ type: "success", text: "Back to the built-in icon." });
    } catch (err) {
      setMessage({ type: "error", text: errorMessage(err) });
    } finally {
      setBusyLevel(0);
    }
  }

  return (
    <section className="card badge-admin">
      <div className="badge-admin-head">
        <div>
          <strong>Badge pictures</strong>
          <p className="muted">Choose a small picture for each level. It is shown on the photo of every user who owns that badge.</p>
        </div>
        <button onClick={onSeed}>Add the 5 standard badges to the shop</button>
      </div>
      <div className="badge-admin-grid">
        {badges.map((badge) => (
          <div key={badge.level} className="badge-admin-slot">
            <UserBadge level={badge.level} size={52} />
            <strong>{badge.level}. {badge.name}</strong>
            <span className="muted">{badge.iconVersion ? "Your picture" : "Built-in icon"}</span>
            <label className={`badge-admin-upload ${busyLevel === badge.level ? "is-busy" : ""}`}>
              {busyLevel === badge.level ? "Saving..." : "Choose picture"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={busyLevel === badge.level}
                onChange={(event) => {
                  upload(badge.level, event.target.files[0]);
                  event.target.value = "";
                }}
              />
            </label>
            {badge.iconVersion > 0 && (
              <button className="badge-admin-reset" disabled={busyLevel === badge.level} onClick={() => reset(badge.level)}>
                Use built-in
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
