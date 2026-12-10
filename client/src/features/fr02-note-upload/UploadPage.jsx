// FR-2: Note Upload  (Owner: Member 2)
// Route: /upload  (login required)
import { useEffect, useRef, useState } from "react";
import api, { errorMessage } from "../../api/axios.js";
import PageHero from "../../components/PageHero.jsx";
import MyUploads from "./MyUploads.jsx";
import AiSummaryPanel from "../fr12-ai-summary/AiSummaryPanel.jsx";
import "./upload.css";

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB, the server checks this again
const ALLOWED_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg", ".webp", ".docx", ".pptx"];

const EMPTY_FORM = { title: "", subject: "", className: "", tags: "", description: "", summary: "", community: "" };

export default function UploadPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const fileInput = useRef(null);
  const [communities, setCommunities] = useState([]); // FR-11: the ones this user has joined

  useEffect(() => {
    api
      .get("/api/communities")
      .then(({ data }) => setCommunities(data.communities.filter((c) => c.joined)))
      .catch(() => setCommunities([])); // the community is optional, so upload still works
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleFile(e) {
    setFile(e.target.files[0] || null);
  }

  // Quick checks before sending. The server checks everything again.
  function validate() {
    if (!form.title.trim()) return "Please enter a title";
    if (!form.subject.trim()) return "Please enter a subject";
    if (!form.description.trim()) return "Please write a short description of the note";
    if (!file) return "Please choose a file to upload";

    const name = file.name.toLowerCase();
    if (!ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext))) {
      return "Only PDF, image (PNG, JPG, WEBP), Word (DOCX) or PowerPoint (PPTX) files are allowed";
    }
    if (file.size > MAX_SIZE) return "File is too large. Maximum size is 10 MB";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    data.append("file", file);

    setBusy(true);
    try {
      const response = await api.post("/api/upload", data);
      setSuccess(response.data.message);
      setForm(EMPTY_FORM);
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      setRefreshKey((key) => key + 1); // reload "My uploads"
    } catch (err) {
      setError(errorMessage(err, "Upload failed. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="upload-page">
      <PageHero
        title="Upload a note"
        subtitle="Share your study note. A reviewer checks it, and you earn points when it is approved."
      />

      <div className="split">
        <div className="split-main">
          <div className="card">
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <form className="form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="title">Title</label>
                <input id="title" name="title" type="text" maxLength={120} value={form.title} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label htmlFor="subject">Subject</label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  maxLength={80}
                  placeholder="For example: Data Structures"
                  value={form.subject}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="className">Class (optional)</label>
                <input
                  id="className"
                  name="className"
                  type="text"
                  maxLength={80}
                  placeholder="For example: Batch 62, Section A"
                  value={form.className}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="tags">Tags (optional)</label>
                <input
                  id="tags"
                  name="tags"
                  type="text"
                  placeholder="Separate with commas: arrays, sorting, midterm"
                  value={form.tags}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Short description</label>
                <textarea
                  id="description"
                  name="description"
                  maxLength={500}
                  placeholder="What is in this note? Anyone can read this without downloading the file."
                  value={form.description}
                  onChange={handleChange}
                />
                <span className="form-hint">{form.description.length}/500 characters</span>
              </div>

              {communities.length > 0 && (
                <div className="form-group">
                  <label htmlFor="community">Community (optional)</label>
                  <select id="community" name="community" value={form.community} onChange={handleChange}>
                    <option value="">No community</option>
                    {communities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <span className="form-hint">
                    Choose a community and this note will appear only inside that community, not in the main Browse feed.
                  </span>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="file">File</label>
                <input
                  id="file"
                  ref={fileInput}
                  type="file"
                  accept={ALLOWED_EXTENSIONS.join(",")}
                  onChange={handleFile}
                />
                <span className="form-hint">PDF, image (PNG, JPG, WEBP), Word (DOCX) or PowerPoint (PPTX). Up to 10 MB.</span>
              </div>

              {/* FR-12: summary box with the AI button */}
              <AiSummaryPanel
                file={file}
                summary={form.summary}
                onSummary={(summary) => setForm((old) => ({ ...old, summary }))}
                onTags={(tags) => setForm((old) => ({ ...old, tags: tags.join(", ") }))}
              />

              <button type="submit" className="btn-primary" disabled={busy}>
                {busy ? "Uploading..." : "Upload note"}
              </button>
            </form>
          </div>
        </div>

        <aside className="split-side">
          <MyUploads refreshKey={refreshKey} />
        </aside>
      </div>
    </div>
  );
}
