import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { COLUMNS } from '../lib/status.js';
import Monogram from './Monogram.jsx';

export default function ProfileCard({ applications }) {
  const { user } = useAuth();

  return (
    <section className="card profile">
      <div className="profile-cover" aria-hidden="true" />
      <Monogram name={user.name} round />
      <h2>{user.name}</h2>
      <p>{user.email}</p>
      <ul>
        {COLUMNS.map((column) => (
          <li key={column.id}>
            <span>{column.label}</span>
            <strong>
              {applications.filter((app) => column.statuses.includes(app.status)).length}
            </strong>
          </li>
        ))}
      </ul>
      <Link to="/board">Open board</Link>
    </section>
  );
}
