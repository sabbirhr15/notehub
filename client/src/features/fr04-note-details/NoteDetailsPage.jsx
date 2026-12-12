// FR-4: Note Details, Like and Save  (Owner: Member 1)
// Route: /notes/:id  (anyone can read the details. Like, save and download need a login.)
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import api, { errorMessage } from "../../api/axios.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { BookmarkIcon, DownloadIcon, HeartIcon } from "../../components/Icons.jsx";
import UserBadge from "../../components/UserBadge.jsx";
import { fileKindLabel, formatDate, formatSize } from "../../utils/format.js";
import ReviewsSection from "../fr07-reviews/ReviewsSection.jsx";
import "./notes.css";

// A failed download sends its JSON error as a blob. This reads the message out of it.
async function downloadErrorMessage(err) {
  const data = err.response && err.response.data;
  if (data instanceof Blob) {
    try {
      const parsed = JSON.parse(await data.text());
      if (parsed.message) return parsed.message;
    } catch (e) {
      // fall through to the generic message
    }
  }
  return errorMessage(err, "Could not download the file. Please try again.");
}

export default function NoteDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [message, setMessage] = useState(null); // { type: "error" | "success", text }
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError("");
    api
      .get(`/api/notes/${id}`)
      .then(({ data }) => {
        if (!cancelled) setNote(data.note);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(errorMessage(err, "Could not load this note."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, user]);

  async function handleLike() {
    setMessage(null);
    setBusy(true);
    try {
      const { data } = await api.post(`/api/notes/${id}/like`);
      setNote({ ...note, likedByMe: true, likesCount: data.likesCount });
    } catch (err) {
      setMessage({ type: "error", text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveToggle() {
    setMessage(null);
    setBusy(true);
    try {
      if (note.savedByMe) {
        await api.delete(`/api/notes/${id}/save`);
        setNote({ ...note, savedByMe: false });
      } else {
        await api.post(`/api/notes/${id}/save`);
        setNote({ ...note, savedByMe: true });
      }
    } catch (err) {
      setMessage({ type: "error", text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  // FR-10: shows what the next download will cost. Own and unapproved notes are always free.
  const [usage, setUsage] = useState(null);
  const countsTowardLimit = !!note && note.status === "approved" && !note.isOwner;

  function loadUsage() {
    if (!user) return Promise.resolve(null);
    return api
      .get("/api/usage")
      .then(({ data }) => {
        setUsage(data);
        return data;
      })
      .catch(() => null); // the server still applies the limit
  }

  useEffect(() => {
    loadUsage();
  }, [id, user]);

  async function handleDownload() {
    setMessage(null);
    if (countsTowardLimit) {
      // Ask again for fresh numbers, then confirm before any points are spent.
      const latest = await loadUsage();
      if (latest && !latest.nextIsFree && !latest.bonus && latest.balance >= latest.cost) {
        const ok = window.confirm(
          `You have used your free downloads. Download for ${latest.cost} points? You have ${latest.balance}.`
        );
        if (!ok) return;
      }
    }
    setBusy(true);
    try {
      const response = await api.get(`/api/notes/${id}/download`, { responseType: "blob" });
      // The browser cannot attach the login token to a plain link, so we fetch the file
      // with the API client and hand it to the browser as a download.
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = note.fileName || "note";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      loadUsage();
    } catch (err) {
      setMessage({ type: "error", text: await downloadErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="muted">Loading note...</p>;
  if (loadError) {
    return (
      <div>
        <div className="alert alert-error">{loadError}</div>
        <Link to="/">Back to all notes</Link>
      </div>
    );
  }

  const approved = note.status === "approved";

  return (
    <div className="note-detail">
      <p>
        <Link to="/">&larr; All notes</Link>
      </p>

      {note.status === "pending" && (
        <div className="alert alert-info">
          This note is waiting for approval. Only you and the reviewers can see it.
        </div>
      )}
      {note.status === "declined" && (
        <div className="alert alert-error">
          This note was declined.
          {note.declineReason ? ` Reason: ${note.declineReason}` : ""}
        </div>
      )}

      <div className={approved ? "split" : undefined}>
        <div className="split-main">
          <article className="note-detail-card">
            <header className="note-detail-header">
              <div className="note-detail-badges">
                <span className="badge badge-kind">{fileKindLabel(note.fileKind)}</span>
                {!approved && <span className={`badge badge-${note.status}`}>{note.status}</span>}
              </div>

              <h1 className="note-detail-title">{note.title}</h1>
              <p className="note-detail-description">{note.description}</p>
            </header>

            <div className="note-detail-body">
              {note.summary && (
                <div className="note-detail-summary">
                  <strong>Summary</strong>
                  <p>{note.summary}</p>
                </div>
              )}

              {note.tags.length > 0 && (
                <div className="tag-list">
                  {note.tags.map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <dl className="detail-meta">
                <div>
                  <dt>Subject</dt>
                  <dd>{note.subject}</dd>
                </div>
                {note.className && (
                  <div>
                    <dt>Class</dt>
                    <dd>{note.className}</dd>
                  </div>
                )}
                <div>
                  <dt>Uploaded by</dt>
                  <dd>{note.authorId ? <Link to={`/users/${note.authorId}`}>{note.authorName}</Link> : note.authorName}{note.authorBadge > 0 && <UserBadge level={note.authorBadge} size={16} className="name-badge" />}</dd>
                </div>
                <div>
                  <dt>Uploaded on</dt>
                  <dd>{formatDate(note.createdAt)}</dd>
                </div>
                <div>
                  <dt>File</dt>
                  <dd>
                    {note.fileName}
                    {note.fileSize ? ` (${formatSize(note.fileSize)})` : ""}
                  </dd>
                </div>
                <div>
                  <dt>Likes</dt>
                  <dd>{note.likesCount}</dd>
                </div>
                <div>
                  <dt>Downloads</dt>
                  <dd>{note.downloadsCount}</dd>
                </div>
              </dl>

              {message && (
                <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`}>
                  {message.text}
                </div>
              )}

              {user ? (
                <div className="btn-row">
                  <button
                    className={note.likedByMe ? "btn-icon btn-liked" : "btn-icon"}
                    onClick={handleLike}
                    disabled={busy || note.likedByMe || note.isOwner || !approved}
                    title={note.isOwner ? "You cannot like your own note" : undefined}
                  >
                    <HeartIcon />
                    {note.likedByMe ? "Liked" : "Like"}
                  </button>
                  <button className="btn-icon" onClick={handleSaveToggle} disabled={busy || !approved}>
                    <BookmarkIcon />
                    {note.savedByMe ? "Remove from saved" : "Save for later"}
                  </button>
                  <button className="btn-primary btn-icon" onClick={handleDownload} disabled={busy}>
                    <DownloadIcon />
                    Download file
                  </button>
                  {usage && countsTowardLimit && !usage.nextIsFree && usage.bonus > 0 && (
                    <Link to="/usage" className="muted">
                      {usage.bonus} bonus {usage.bonus === 1 ? "download" : "downloads"} left
                    </Link>
                  )}
                  {usage && countsTowardLimit && (usage.nextIsFree || !usage.bonus) && (
                    <Link to="/usage" className="muted">
                      {usage.nextIsFree
                        ? `${Math.min(usage.day.remaining, usage.month.remaining)} free downloads left`
                        : `Next download costs ${usage.cost} points`}
                    </Link>
                  )}
                </div>
              ) : (
                <p className="alert alert-info">
                  <Link to="/login" state={{ from: location.pathname }}>
                    Log in
                  </Link>{" "}
                  to like, save or download this note.
                </p>
              )}
            </div>
          </article>
        </div>

        {/* FR-7: approved reviews and the review form for reviewers */}
        {approved && (
          <aside className="split-side">
            <ReviewsSection noteId={id} />
          </aside>
        )}
      </div>
    </div>
  );
}
