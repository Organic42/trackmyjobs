import assert from 'node:assert/strict';
import test from 'node:test';

import { FOLLOW_UP_BONUS, createGame, placeFreeCell, requestDirection, stepGame } from './snake.js';

const running = (state) => ({ ...state, status: 'running' });

test('moving advances the head and keeps the same length', () => {
  const state = running(createGame({ width: 8, height: 8, random: () => 0 }));
  const next = stepGame(state);
  assert.deepEqual(next.snake[0], { x: state.snake[0].x + 1, y: state.snake[0].y });
  assert.equal(next.snake.length, state.snake.length);
});

test('eating a reply grows the snake and adds reply points', () => {
  let state = running(createGame({ width: 8, height: 8, random: () => 0 }));
  state = { ...state, reply: { x: state.snake[0].x + 1, y: state.snake[0].y } };
  const next = stepGame(state);
  assert.equal(next.snake.length, state.snake.length + 1);
  assert.equal(next.replyCount, 1);
  assert.equal(next.score, 10);
});

test('hitting a wall ends the game', () => {
  let state = running(createGame({ width: 4, height: 4 }));
  state = {
    ...state,
    snake: [
      { x: 3, y: 2 },
      { x: 2, y: 2 },
      { x: 1, y: 2 },
    ],
    direction: 'right',
  };
  const next = stepGame(state);
  assert.equal(next.status, 'gameover');
  assert.equal(next.reason, 'wall');
});

test('hitting the top, bottom, and left walls ends the game', () => {
  const cases = [
    {
      snake: [
        { x: 2, y: 0 },
        { x: 2, y: 1 },
        { x: 2, y: 2 },
      ],
      direction: 'up',
    },
    {
      snake: [
        { x: 2, y: 3 },
        { x: 2, y: 2 },
        { x: 2, y: 1 },
      ],
      direction: 'down',
    },
    {
      snake: [
        { x: 0, y: 2 },
        { x: 1, y: 2 },
        { x: 2, y: 2 },
      ],
      direction: 'left',
    },
  ];
  for (const { snake, direction } of cases) {
    const state = {
      ...running(createGame({ width: 4, height: 4 })),
      snake,
      direction,
    };
    const next = stepGame(state);
    assert.equal(next.status, 'gameover');
    assert.equal(next.reason, 'wall');
  }
});

test('hitting itself ends the game', () => {
  let state = running(createGame({ width: 8, height: 8 }));
  state = {
    ...state,
    direction: 'left',
    snake: [
      { x: 3, y: 3 },
      { x: 3, y: 4 },
      { x: 2, y: 4 },
      { x: 2, y: 3 },
      { x: 2, y: 2 },
    ],
  };
  const next = stepGame(state);
  assert.equal(next.status, 'gameover');
  assert.equal(next.reason, 'self');
});

test('immediate reversal is ignored', () => {
  const state = running(createGame({ width: 8, height: 8 }));
  const next = requestDirection(state, 'left');
  assert.equal(next.direction, 'right');
});

test('rapid presses compare against the last moved direction', () => {
  let state = running(createGame({ width: 8, height: 8 }));
  state = requestDirection(state, 'up');
  const next = requestDirection(state, 'left');
  assert.equal(next.direction, 'up');
});

test('food never appears on the snake', () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
  ];
  for (let i = 0; i < 20; i += 1) {
    const reply = placeFreeCell(3, 3, snake, () => i / 20);
    assert.equal(
      snake.some((cell) => cell.x === reply.x && cell.y === reply.y),
      false,
    );
  }
});

test('a follow-up token appears after every 3 replies and never overlaps reply or snake', () => {
  let state = running(createGame({ width: 20, height: 20, random: () => 0 }));
  for (let count = 1; count <= 3; count += 1) {
    state = {
      ...state,
      reply: { x: state.snake[0].x + 1, y: state.snake[0].y },
    };
    state = stepGame(state);
  }
  assert.equal(state.replyCount, 3);
  assert.ok(state.followUpToken);
  assert.equal(
    state.snake.some(
      (cell) => cell.x === state.followUpToken.x && cell.y === state.followUpToken.y,
    ),
    false,
  );
  assert.equal(
    state.followUpToken.x === state.reply.x && state.followUpToken.y === state.reply.y,
    false,
  );
});

test('a second follow-up token is not added while one remains', () => {
  let state = running(createGame({ width: 8, height: 8, random: () => 0 }));
  state = { ...state, replyCount: 5, followUpToken: { x: 7, y: 7 } };
  const existing = state.followUpToken;
  state = { ...state, reply: { x: state.snake[0].x + 1, y: state.snake[0].y } };
  state = stepGame(state);
  assert.equal(state.replyCount, 6);
  assert.deepEqual(state.followUpToken, existing);
});

test('new reply and follow-up token placements avoid the snake', () => {
  let state = running(createGame({ width: 12, height: 12, random: () => 0 }));
  state = {
    ...state,
    snake: [
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 3, y: 5 },
      { x: 0, y: 0 },
    ],
    replyCount: 2,
    reply: { x: 6, y: 5 },
  };
  state = stepGame(state, () => 0);

  assert.equal(state.replyCount, 3);
  assert.ok(state.reply);
  assert.ok(state.followUpToken);
  for (const pickup of [state.reply, state.followUpToken]) {
    assert.equal(
      state.snake.some((cell) => cell.x === pickup.x && cell.y === pickup.y),
      false,
    );
  }
  assert.equal(
    state.reply.x === state.followUpToken.x && state.reply.y === state.followUpToken.y,
    false,
  );
});

test('eating a follow-up trims one segment and awards 25 bonus points', () => {
  let state = running(createGame({ width: 8, height: 8, random: () => 0 }));
  state = {
    ...state,
    status: 'running',
    followUpToken: { x: state.snake[0].x + 1, y: state.snake[0].y },
  };
  state = { ...state, snake: [...state.snake, { x: 0, y: 0 }, { x: 0, y: 1 }], score: 30 };
  const next = stepGame(state);
  assert.equal(next.snake.length, state.snake.length - 1);
  assert.equal(next.followUpToken, null);
  assert.equal(next.score, state.score + FOLLOW_UP_BONUS);
});

test('a follow-up never trims below the starting length', () => {
  let state = running(createGame({ width: 8, height: 8, random: () => 0 }));
  state = { ...state, followUpToken: { x: state.snake[0].x + 1, y: state.snake[0].y } };
  const next = stepGame(state);
  assert.equal(next.snake.length, state.startingLength);
});
