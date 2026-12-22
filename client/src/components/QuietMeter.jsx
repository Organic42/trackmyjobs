import { plural } from '../lib/format.js';

const DAYS_PER_STAGE = 7;
const STAGES = ['Follow up', 'Follow up again', 'Let it go'];

/**
 * 21 marks, one per day of silence, in three groups of seven. Each follow-up moves the
 * count to the next group, so the meter shows both the wait and how close it is to closing.
 */
export default function QuietMeter({ application, showStages = false }) {
  const { nextAction, followUpCount } = application;
  if (!nextAction) return null;

  const { quietDays, isDue, type } = nextAction;
  const current = Math.min(followUpCount, STAGES.length - 1);
  const advice = type === 'close' ? 'time to close it' : 'follow-up due';
  const wait = quietDays === 0 ? 'In touch today' : `Quiet for ${plural(quietDays, 'day')}`;

  // Earlier groups are complete, the current one counts up, later ones are empty.
  const filledIn = (stage) => {
    if (stage < current) return DAYS_PER_STAGE;
    return stage === current ? Math.min(quietDays, DAYS_PER_STAGE) : 0;
  };

  return (
    <div className={`meter ${isDue ? 'is-due' : ''} ${showStages ? 'is-large' : ''}`}>
      <p>{isDue ? `${wait}, ${advice}` : wait}</p>
      <div className="meter-stages" aria-hidden="true">
        {STAGES.map((label, stage) => (
          <div key={label} className={stage === current ? 'is-current' : ''}>
            <div className="meter-marks">
              {Array.from({ length: DAYS_PER_STAGE }, (_, day) => (
                <i key={day} className={day < filledIn(stage) ? 'is-filled' : ''} />
              ))}
            </div>
            {showStages && <span>{label}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
