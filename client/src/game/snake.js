export const DIRECTIONS = Object.freeze({
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
});

export const FOLLOW_UP_BONUS = 25;
export const REPLY_POINTS = 10;

export function sameCell(a, b) {
  return Boolean(a && b && a.x === b.x && a.y === b.y);
}

export function cellKey(cell) {
  return `${cell.x},${cell.y}`;
}

export function placeFreeCell(width, height, blocked, random = Math.random) {
  const blockedKeys = new Set(blocked.filter(Boolean).map(cellKey));
  const open = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!blockedKeys.has(`${x},${y}`)) open.push({ x, y });
    }
  }
  if (open.length === 0) return null;
  const index = Math.min(open.length - 1, Math.floor(random() * open.length));
  return open[index];
}

export function createGame(options = {}) {
  const width = options.width ?? 20;
  const height = options.height ?? 20;
  const random = options.random ?? Math.random;
  const startLength = options.startLength ?? 3;
  const centerX = Math.floor(width / 2);
  const centerY = Math.floor(height / 2);
  const snake = Array.from({ length: startLength }, (_unused, index) => ({
    x: centerX - index,
    y: centerY,
  }));

  return {
    width,
    height,
    snake,
    startingLength: startLength,
    direction: 'right',
    lastMovedDirection: 'right',
    random,
    reply: placeFreeCell(width, height, snake, random),
    followUpToken: null,
    replyCount: 0,
    score: 0,
    status: options.status ?? 'ready',
  };
}

export function isOppositeDirection(current, requested) {
  const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' };
  return opposite[current] === requested;
}

export function requestDirection(state, requested) {
  if (!DIRECTIONS[requested]) return state;
  const lastMoved = state.lastMovedDirection ?? state.direction;
  if (isOppositeDirection(lastMoved, requested)) return state;
  return { ...state, direction: requested };
}

export function stepGame(state, random = state.random ?? Math.random) {
  if (state.status !== 'running') return state;

  const delta = DIRECTIONS[state.direction];
  const head = state.snake[0];
  const nextHead = { x: head.x + delta.x, y: head.y + delta.y };

  if (nextHead.x < 0 || nextHead.y < 0 || nextHead.x >= state.width || nextHead.y >= state.height) {
    return { ...state, status: 'gameover', reason: 'wall' };
  }

  const ateReply = sameCell(nextHead, state.reply);
  const ateFollowUp = sameCell(nextHead, state.followUpToken);
  const bodyToCheck = ateReply ? state.snake : state.snake.slice(0, -1);
  if (bodyToCheck.some((cell) => sameCell(cell, nextHead))) {
    return { ...state, status: 'gameover', reason: 'self' };
  }

  let snake = [nextHead, ...state.snake];
  let reply = state.reply;
  let followUpToken = state.followUpToken;
  let replyCount = state.replyCount;
  let score = state.score;

  if (ateReply) {
    replyCount += 1;
    score += REPLY_POINTS;
    reply = placeFreeCell(
      state.width,
      state.height,
      [...snake, ...(followUpToken ? [followUpToken] : [])],
      random,
    );

    if (replyCount % 3 === 0 && !followUpToken) {
      followUpToken = placeFreeCell(
        state.width,
        state.height,
        [...snake, ...(reply ? [reply] : [])],
        random,
      );
    }
  } else {
    snake.pop();
  }

  if (ateFollowUp) {
    followUpToken = null;
    score += FOLLOW_UP_BONUS;
    if (snake.length > state.startingLength) snake.pop();
  }

  return {
    ...state,
    lastMovedDirection: state.direction,
    snake,
    reply,
    followUpToken,
    replyCount,
    score,
  };
}
