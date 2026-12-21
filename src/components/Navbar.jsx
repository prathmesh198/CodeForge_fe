import { Link, NavLink, useNavigate } from "react-router-dom";
import { Code2, Search, Bell, UserRound, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { getStoredUser, logoutUser } from "../api";

export default function Navbar() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [user, setUser] = useState(() => getStoredUser());

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser());
    window.addEventListener("auth-change", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("auth-change", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  const logout = () => {
    logoutUser();
    navigate("/login");
  };

  const submitSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/problems?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <header className="navbar">
      <Link className="brand" to="/">
        <span className="brand-icon"><Code2 size={23} /></span>
        <span>CodeForge</span>
      </Link>

      <nav className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/problems">Problems</NavLink>
        <NavLink to="/roadmap">Roadmap</NavLink>
        {user && <NavLink to="/profile">Profile</NavLink>}
      </nav>

      <form className="search-box" onSubmit={submitSearch}>
        <Search size={17} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search problems..."
        />
      </form>

      <div className="nav-actions">
        <button className="icon-btn" type="button" aria-label="Notifications">
          <Bell size={18} />
        </button>
        {user ? (
          <>
            <Link className="user-chip" to="/profile">
              <span className="avatar"><UserRound size={17} /></span>
              <span>{user.username}</span>
            </Link>
            <button className="icon-btn" type="button" onClick={logout} title="Logout" aria-label="Logout">
              <LogOut size={17} />
            </button>
          </>
        ) : (
          <>
            <Link className="nav-login" to="/login">Login</Link>
            <Link className="gradient-btn small" to="/register">Sign Up</Link>
          </>
        )}
      </div>
    </header>
  );
}
