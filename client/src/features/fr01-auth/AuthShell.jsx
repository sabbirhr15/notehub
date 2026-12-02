// FR-1: shared layout of the login and register pages: a blue welcome panel next to the form.
import "./auth.css";

export default function AuthShell({ title, children }) {
  return (
    <div className="auth-page">
      <aside className="auth-side">
        <span className="auth-blob auth-blob-one" aria-hidden="true" />
        <span className="auth-blob auth-blob-two" aria-hidden="true" />
        <p className="auth-brand">NoteHub</p>
        <p className="auth-headline">Study notes, shared by students.</p>
        <p className="auth-text">Upload your notes, get them approved and help others learn.</p>
      </aside>

      <section className="auth-main">
        <h1>{title}</h1>
        {children}
      </section>
    </div>
  );
}
