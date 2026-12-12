import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import { LogoIcon } from "./Icons.jsx";
import Avatar from "./Avatar.jsx";
import "../styles/navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isReviewer = user && (user.role === "reviewer" || user.role === "admin");
  const isAdmin = user && user.role === "admin";

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <span className="brand-mark">
          <LogoIcon size={20} />
        </span>
        NoteHub
      </Link>

      {/* NavLink adds the class "active" to the link of the open page */}
      <div className="nav-links">
        <NavLink to="/" end>Browse</NavLink>
        <NavLink to="/communities">Communities</NavLink>
        {/* Admins manage and observe the platform, so they skip the personal pages. */}
        {user && !isAdmin && <NavLink to="/upload">Upload</NavLink>}
        {user && !isAdmin && <NavLink to="/saved">Saved</NavLink>}
        {user && !isAdmin && <NavLink to="/my-reviews">My reviews</NavLink>}
        {user && !isAdmin && <NavLink to="/points">Points</NavLink>}
        {user && !isAdmin && <NavLink to="/usage">Usage</NavLink>}
        {user && !isAdmin && <NavLink to="/rewards">Rewards</NavLink>}
        {user && <NavLink to="/leaderboard">Leaderboard</NavLink>}
        {user && !isAdmin && <NavLink to="/feedback">Feedback</NavLink>}
        {user && !isReviewer && <NavLink to="/reviewer-request">Become a reviewer</NavLink>}
        {isReviewer && <NavLink to="/review/queue">Approval queue</NavLink>}
        {isAdmin && <NavLink to="/admin/reviewers">Reviewers</NavLink>}
        {isAdmin && <NavLink to="/admin/feedback">All feedback</NavLink>}
        {isAdmin && <NavLink to="/admin/rewards">Manage rewards</NavLink>}
      </div>

      <div className="nav-user">
        <ThemeToggle />
        {user ? (
          <>
            <Link to={`/users/${user.id}`} className="nav-profile" title="My profile">
              <Avatar user={user} />
              <span className="nav-name">
                <strong>{user.name}</strong>
                <small>{user.role}</small>
              </span>
            </Link>
            <button onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-button">Log in</Link>
            <Link to="/register" className="nav-button nav-button-primary">Sign up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
