// Extra feature: User Profile  (Owner: Member 1)
// Route: /users/:id  (anyone can open it. The owner also gets edit forms.)
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errorMessage } from "../../api/axios.js";
import { useAuth } from "../../context/AuthContext.jsx";
import Avatar from "../../components/Avatar.jsx";
import NoteCard from "../../components/NoteCard.jsx";
import PageHero from "../../components/PageHero.jsx";
import { formatDate } from "../../utils/format.js";
import { shrinkPhoto } from "../../utils/image.js";
import "./profile.css";

const ROLE_LABELS = { member: "Member", reviewer: "Reviewer", admin: "Admin" };

// The owner's forms: name, photo and password.
function EditPanel({ profile, onChanged }) {
  const { updateUser } = useAuth();
  const fileInput = useRef(null);
  const [name, setName] = useState(profile.name);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [msg, setMsg] = useState(null); // { type, text }
  const [busy, setBusy] = useState("");

  function done(type, text, user) {
    setMsg({ type, text });
    if (user) {
      updateUser({ name: user.name, avatarVersion: user.avatarVersion });
      onChanged();
    }
  }

  async function saveName(event) {
    event.preventDefault();
    setMsg(null);
    setBusy("name");
    try {
      const { data } = await api.put("/api/users/me", { name });
      done("success", "Your name was updated.", data.user);
    } catch (err) {
      done("error", errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  async function pickPhoto(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;
    setMsg(null);
    if (file.size > 10 * 1024 * 1024) return done("error", "Please choose a smaller photo.");
    setBusy("photo");
    try {
      const small = await shrinkPhoto(file);
      const body = new FormData();
      body.append("avatar", small, "photo.jpg");
      const { data } = await api.put("/api/users/me/avatar", body);
      done("success", "Your photo was updated.", data.user);
    } catch (err) {
      done("error", err.response ? errorMessage(err) : "That file is not an image the browser can read.");
    } finally {
      setBusy("");
    }
  }

  async function removePhoto() {
    setMsg(null);
    setBusy("photo");
    try {
      const { data } = await api.delete("/api/users/me/avatar");
      done("success", "Your photo was removed.", data.user);
    } catch (err) {
      done("error", errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    setMsg(null);
    setBusy("password");
    try {
      await api.put("/api/users/me/password", { currentPassword: current, newPassword: next });
      setCurrent("");
      setNext("");
      done("success", "Your password was changed.");
    } catch (err) {
      done("error", errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="card profile-edit">
      <h2>Edit my profile</h2>
      {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="form-group">
        <label>Photo</label>
        <div className="btn-row">
          <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={pickPhoto} />
          <button type="button" onClick={() => fileInput.current.click()} disabled={busy === "photo"}>
            {busy === "photo" ? "Saving..." : profile.avatarVersion ? "Change photo" : "Upload photo"}
          </button>
          {profile.avatarVersion > 0 && (
            <button type="button" className="btn-danger" onClick={removePhoto} disabled={busy === "photo"}>
              Remove
            </button>
          )}
        </div>
        <span className="form-hint">JPG, PNG or WEBP. It is made small (256 px) automatically.</span>
      </div>

      <form className="form" onSubmit={saveName}>
        <div className="form-group">
          <label htmlFor="pf-name">Name</label>
          <input id="pf-name" type="text" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} />
        </div>
        <div className="btn-row">
          <button type="submit" className="btn-primary" disabled={busy === "name"}>
            {busy === "name" ? "Saving..." : "Save name"}
          </button>
        </div>
      </form>

      <form className="form" onSubmit={savePassword}>
        <div className="form-group">
          <label htmlFor="pf-current">Current password</label>
          <input id="pf-current" type="password" autoComplete="current-password" value={current} onChange={(event) => setCurrent(event.target.value)} />
        </div>
        <div className="form-group">
          <label htmlFor="pf-new">New password</label>
          <input id="pf-new" type="password" autoComplete="new-password" value={next} onChange={(event) => setNext(event.target.value)} />
          <span className="form-hint">At least 6 characters with a letter, a number and a special character.</span>
        </div>
        <div className="btn-row">
          <button type="submit" className="btn-primary" disabled={busy === "password" || !current || !next}>
            {busy === "password" ? "Saving..." : "Change password"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    setError("");
    api
      .get(`/api/users/${id}`, { params: { page } })
      .then((res) => !cancelled && setProfile(res.data))
      .catch((err) => !cancelled && setError(errorMessage(err, "Could not load this profile.")));
    return () => {
      cancelled = true;
    };
  }, [id, page, reload, user && user.id]);

  if (error) {
    return (
      <div className="page-wide">
        <PageHero title="Profile" subtitle="This profile could not be shown." />
        <div className="alert alert-error">{error}</div>
        <Link to="/">Back to all notes</Link>
      </div>
    );
  }
  if (!profile) return <p className="muted">Loading...</p>;

  const stats = [
    { label: "Approved notes", value: profile.stats.notes },
    { label: "Likes received", value: profile.stats.likes },
    { label: "Downloads", value: profile.stats.downloads },
  ];
  if (profile.role !== "member") stats.push({ label: "Reviews written", value: profile.stats.reviews });

  return (
    <div className="page-wide">
      <PageHero
        title={profile.isMe ? "My profile" : profile.name}
        subtitle={`${ROLE_LABELS[profile.role] || profile.role} | Joined ${formatDate(profile.joinedAt)}`}
      />

      <div className="split">
        <div className="split-main">
          <div className="profile-stats">
            {stats.map((item) => (
              <div key={item.label} className="card">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>

          <h2>Notes by {profile.isMe ? "me" : profile.name}</h2>
          {profile.notes.length === 0 && (
            <p className="muted empty-state">
              {profile.isMe ? "You have no approved notes yet. " : "No approved notes yet. "}
              {profile.isMe && <Link to="/upload">Upload one</Link>}
            </p>
          )}
          <div className="note-grid profile-notes">
            {profile.notes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>

          {profile.pages > 1 && (
            <div className="pagination">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {profile.page} of {profile.pages}</span>
              <button disabled={page >= profile.pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </div>

        <aside className="split-side profile-side">
          <div className="card profile-card">
            <Avatar user={profile} size={104} />
            <h2>{profile.name}</h2>
            <span className={`badge badge-role-${profile.role}`}>{ROLE_LABELS[profile.role] || profile.role}</span>
            {profile.isMe && <p className="muted">{profile.email}</p>}
            {profile.badges.length > 0 ? (
              <div className="profile-badges">
                {profile.badges.map((title) => (
                  <span key={title} className="profile-badge">{title}</span>
                ))}
              </div>
            ) : (
              profile.isMe && (
                <p className="muted">
                  No badges yet. <Link to="/rewards">Buy one in the Rewards shop</Link>.
                </p>
              )
            )}
            {profile.isMe && (
              <div className="btn-row profile-links">
                <Link to="/points">My points</Link>
                <Link to="/my-rewards">My rewards</Link>
                <Link to="/leaderboard">Leaderboard</Link>
              </div>
            )}
          </div>

          {profile.isMe && <EditPanel profile={profile} onChanged={() => setReload((n) => n + 1)} />}
        </aside>
      </div>
    </div>
  );
}
