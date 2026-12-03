// FR-12: AI Note Summary and Auto Tagging  (Owner: Member 3)
// Used inside the Note Upload form (FR-2). The author can edit whatever the AI suggests.
import { useEffect, useRef, useState } from "react";
import api, { errorMessage } from "../../api/axios.js";
import "./ai.css";

const AI_TYPES = [".pdf", ".png", ".jpg", ".jpeg", ".webp"];

export default function AiSummaryPanel({ file, summary, onSummary, onTags }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const currentFile = useRef(file);
  const canUseAi = !!file && AI_TYPES.some((ext) => file.name.toLowerCase().endsWith(ext));

  useEffect(() => {
    currentFile.current = file;
    setError("");
    setBusy(false);
  }, [file]);

  async function generate() {
    const asked = file;
    const data = new FormData();
    data.append("file", asked);
    setBusy(true);
    setError("");
    try {
      const response = await api.post("/api/ai/summarize", data);
      if (currentFile.current !== asked) return; // the user picked another file meanwhile
      onSummary(response.data.summary);
      onTags(response.data.tags);
    } catch (err) {
      if (currentFile.current === asked) setError(errorMessage(err, "The AI could not make a summary."));
    } finally {
      if (currentFile.current === asked) setBusy(false);
    }
  }

  return (
    <div className="form-group ai-panel">
      <label htmlFor="summary">Summary (optional)</label>
      {canUseAi && (
        <button type="button" className="ai-button" onClick={generate} disabled={busy}>
          {busy ? "Reading your file..." : "Suggest summary and tags with AI"}
        </button>
      )}
      <textarea
        id="summary"
        maxLength={1000}
        value={summary}
        onChange={(e) => onSummary(e.target.value)}
        placeholder="A longer summary of the note"
      />
      {error && <div className="alert alert-error">{error}</div>}
      <span className="form-hint">
        {canUseAi
          ? "The file is sent to Google Gemini. Do not use AI for private files. Check the result before uploading."
          : "AI works for PDF and image files. For Word and PowerPoint, write the summary yourself."}
      </span>
    </div>
  );
}
