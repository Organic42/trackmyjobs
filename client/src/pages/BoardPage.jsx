import { useOutletContext } from 'react-router-dom';
import Board from '../components/Board.jsx';

export default function BoardPage() {
  const { applications, search, actions } = useOutletContext();

  const term = search.trim().toLowerCase();
  const visible = applications.filter((app) =>
    [app.company, app.role, app.location].some((text) => text?.toLowerCase().includes(term)),
  );

  return (
    <>
      <div className="board-head">
        <h1>{term ? `Results for “${search.trim()}”` : 'Your board'}</h1>
        <p className="hint">Drag a card to move it, or select it and press Shift + ← →</p>
      </div>
      {visible.length > 0 ? (
        <Board applications={visible} onOpen={actions.open} onMove={actions.moveToColumn} />
      ) : (
        <p className="page-message">No company, role or location matches. Try a shorter word.</p>
      )}
    </>
  );
}
