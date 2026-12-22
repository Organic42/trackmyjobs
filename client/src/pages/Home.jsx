import { Link, useOutletContext } from 'react-router-dom';
import FollowUpPost from '../components/FollowUpPost.jsx';
import InsightsPanel from '../components/InsightsPanel.jsx';
import Monogram from '../components/Monogram.jsx';
import ProfileCard from '../components/ProfileCard.jsx';
import UpcomingList from '../components/UpcomingList.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { plural } from '../lib/format.js';

export default function Home() {
  const { user } = useAuth();
  const { applications, insights, actions } = useOutletContext();

  // The oldest deadline comes first, both for what is due now and for what comes next.
  const waiting = applications
    .filter((app) => app.nextAction)
    .sort((a, b) => a.nextAction.dueAt.localeCompare(b.nextAction.dueAt));
  const due = waiting.filter((app) => app.nextAction.isDue);
  const upcoming = waiting.filter((app) => !app.nextAction.isDue);

  return (
    <div className="home">
      <aside>
        <ProfileCard applications={applications} />
      </aside>

      <div className="feed">
        <div className="card composer">
          <Monogram name={user.name} round />
          <button onClick={actions.add}>Add an application</button>
        </div>
        <h1>
          {due.length > 0
            ? `${plural(due.length, 'company', 'companies')} went quiet on you`
            : 'Nobody to chase today'}
        </h1>
        {due.map((app) => (
          <FollowUpPost
            key={app._id}
            application={app}
            onOpen={actions.open}
            onFollowUp={actions.followUp}
            onClose={actions.closeAsNoReply}
          />
        ))}
        <UpcomingList applications={upcoming} onOpen={actions.open} />
        <Link className="card break-link" to="/break">
          <span aria-hidden="true">↗</span>
          <div>
            <strong>Take a break</strong>
            <p>Play a quick game while replies are quiet.</p>
          </div>
        </Link>
      </div>

      <aside>
        <InsightsPanel insights={insights} />
      </aside>
    </div>
  );
}
