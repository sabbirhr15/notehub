// FR-11: Communities  (Owner: Member 2)
// Route: /communities/:id  (any logged-in user)
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errorMessage } from "../../api/axios.js";
import NoteCard from "../../components/NoteCard.jsx";
import PageHero from "../../components/PageHero.jsx";
import "./communities.css";

export default function CommunityDetailPage() {
  const { id } = useParams();
  const [community, setCommunity] = useState(null);
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCommunity(null);
    setError("");
    api
      .get(`/api/communities/${id}`)
      .then(({ data }) => {
        setCommunity(data.community);
        setNotes(data.notes);
      })
      .catch((err) => setError(errorMessage(err, "Could not load this community.")));
  }, [id]);

  async function toggle() {
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post(`/api/communities/${id}/${community.joined ? "leave" : "join"}`);
      setCommunity(data.community);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p><Link to="/communities">&larr; All communities</Link></p>
      {error && <div className="alert alert-error">{error}</div>}
      {!community && !error && <p className="muted">Loading...</p>}

      {community && (
        <>
          <PageHero title={community.name} subtitle={community.description || `A ${community.type} community`} />
          <div className="btn-row community-actions">
            <button className={community.joined ? "" : "btn-primary"} onClick={toggle} disabled={busy}>
              {community.joined ? "Leave community" : "Join community"}
            </button>
            {community.joined && <Link to="/upload">Upload a note here</Link>}
            <span className="muted">{community.memberCount} members | {community.noteCount} notes</span>
          </div>

          {notes.length === 0 && <p className="muted empty-state">No approved notes here yet.</p>}
          <div className="note-grid">
            {notes.map((note) => <NoteCard key={note.id} note={note} />)}
          </div>
        </>
      )}
    </div>
  );
}
