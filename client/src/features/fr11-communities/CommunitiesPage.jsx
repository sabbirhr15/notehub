// FR-11: Communities  (Owner: Member 2)
// Route: /communities  (any logged-in user)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../../api/axios.js";
import { useAuth } from "../../context/AuthContext.jsx";
import PageHero from "../../components/PageHero.jsx";
import "./communities.css";

const EMPTY = { name: "", type: "subject", description: "" };

export default function CommunitiesPage() {
  const { user } = useAuth();
  const canCreate = user.role === "reviewer" || user.role === "admin";
  const [communities, setCommunities] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function load() {
    return api
      .get("/api/communities")
      .then(({ data }) => setCommunities(data.communities))
      .catch((err) => setError(errorMessage(err, "Could not load communities.")));
  }

  useEffect(() => {
    load();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/api/communities", form);
      setForm(EMPTY);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHero title="Communities" subtitle="Join a subject or class community and share notes there." />
      {error && <div className="alert alert-error">{error}</div>}

      <div className={canCreate ? "split" : undefined}>
        <div className="split-main">
          {!communities && !error && <p className="muted">Loading...</p>}
          {communities && communities.length === 0 && <p className="muted empty-state">No communities yet.</p>}

          <div className="community-grid">
            {(communities || []).map((c) => (
              <article key={c.id} className="card community-card">
                <div className="btn-row">
                  <span className="badge badge-kind">{c.type}</span>
                  {c.joined && <span className="badge badge-approved">Joined</span>}
                </div>
                <h3><Link to={`/communities/${c.id}`}>{c.name}</Link></h3>
                {c.description && <p className="muted">{c.description}</p>}
                <p className="community-count">{c.memberCount} members | {c.noteCount} notes</p>
              </article>
            ))}
          </div>
        </div>

        {canCreate && (
          <aside className="split-side">
            <form className="form card community-form" onSubmit={handleCreate}>
              <strong>Create a community</strong>
              <div className="form-group">
                <label htmlFor="c-name">Name</label>
                <input id="c-name" name="name" type="text" maxLength={60} value={form.name} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label htmlFor="c-type">Type</label>
                <select id="c-type" name="type" value={form.type} onChange={handleChange}>
                  <option value="subject">Subject</option>
                  <option value="class">Class</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="c-desc">Description (optional)</label>
                <textarea id="c-desc" name="description" maxLength={300} value={form.description} onChange={handleChange} />
              </div>
              <div className="btn-row">
                <button type="submit" className="btn-primary" disabled={busy}>Create</button>
              </div>
            </form>
          </aside>
        )}
      </div>
    </div>
  );
}
