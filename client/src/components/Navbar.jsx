import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from './Icon.jsx';

export default function Navbar({ search, onSearch, onAdd, dueCount }) {
  const { logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          TrackMyJobs
        </NavLink>
        <label className="search">
          <Icon name="search" />
          <span className="visually-hidden">Search applications</span>
          <input
            type="search"
            placeholder="Search applications"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
          />
        </label>
        <nav className="nav-items" aria-label="Main">
          <NavLink to="/" end>
            <Icon name="home" />
            Home
            {dueCount > 0 && (
              <span className="nav-count">
                {dueCount}
                <span className="visually-hidden"> due</span>
              </span>
            )}
          </NavLink>
          <NavLink to="/board">
            <Icon name="board" />
            Board
          </NavLink>
          <button onClick={onAdd}>
            <Icon name="add" />
            Add
          </button>
          <button onClick={logout}>
            <Icon name="logout" />
            Log out
          </button>
        </nav>
      </div>
    </header>
  );
}
