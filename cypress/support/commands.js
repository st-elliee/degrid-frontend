/** Call the configured API and return the data from its response envelope. */
function requestGameApi(method, path, status, body, missingMessages = []) {
  const apiUrl = Cypress.expose('apiUrl');

  return cy.request({
    method,
    url: `${apiUrl}${path}`,
    ...(body === undefined ? {} : { body }),
    failOnStatusCode: false,
    retryOnNetworkFailure: method === 'GET',
  }).then((response) => {
    const { error, message } = response.body ?? {};
    if (response.status === 404 && response.body?.success === false &&
        error === 'NOT_FOUND' && missingMessages.includes(message)) {
      return null;
    }

    expect(response.status, `${method} ${path}: ${message ?? 'HTTP status'}`).to.equal(status);
    expect(response.body.success, `${method} ${path}: API success`).to.equal(true);
    return response.body.data;
  });
}

/** Create a game with fresh players by default, or use explicit test player IDs. */
Cypress.Commands.add('createGame', ({
  players = Array.from({ length: 4 }, (_, index) => ({ username: `TestPlayer${index + 1}` })),
  language = 'en',
  maxPlayers = players.length,
} = {}) => {
  return requestGameApi('POST', '/games', 201, { players, language, maxPlayers })
    .then(({ gameId, players: gamePlayers }) => ({
      gameId,
      playerIds: gamePlayers.map(({ playerId }) => playerId),
    }));
});

/** Initialize the default turn order, or pass every player ID in the desired order. */
Cypress.Commands.add('setTurnOrder', (gameId, turnOrder) => {
  const path = `/games/${gameId}/turn-order`;
  return turnOrder === undefined
    ? requestGameApi('POST', path, 200)
    : requestGameApi('PUT', path, 200, { turnOrder });
});

/** Remove one player from this game. An already absent player needs no cleanup. */
Cypress.Commands.add('forfeitGame', (gameId, playerId) => {
  return requestGameApi('PUT', `/games/${gameId}/players/${playerId}/forfeit`, 200,
    { inGame: false }, ['Game not found.', 'Player not found.']);
});

/** Remove a test player from their games and the queue. */
Cypress.Commands.add('exitGame', (playerId) => {
  return requestGameApi('PUT', `/players/${playerId}/exit`, 200,
    { exit: true }, ['Player not found.']);
});

/** Clean up the recorded game without changing other games or the queue. */
Cypress.Commands.add('cleanupGame', ({ gameId, playerIds }) => {
  return cy.wrap(playerIds, { log: false }).each((playerId) => {
    return cy.forfeitGame(gameId, playerId);
  });
});

/** Players that can be selected on Home ("Playing as"). */
const HOME_PLAYER_IDS = Array.from({ length: 48 }, (_, index) => index + 1);

/**
 * Find Home players (IDs 1–48) that are neither in an active game nor in the queue.
 * Searches from 48 downwards to stay away from the seed players of the manual scenarios.
 */
Cypress.Commands.add('findFreePlayers', (count) => {
  return requestGameApi('GET', '/games', 200).then((games) => {
    const busy = new Set();
    for (const game of games) {
      if (game.status === 'finished') continue;
      for (const { playerId } of game.players) busy.add(playerId);
    }
    return requestGameApi('GET', '/queue/players', 200).then((queue) => {
      for (const { playerId } of queue.players) busy.add(playerId);
      const free = HOME_PLAYER_IDS.filter((id) => !busy.has(id)).reverse().slice(0, count);
      expect(free, 'free Home players').to.have.length(count);
      return free;
    });
  });
});

/** Add a player to the queue. The response is the queue after the join. */
Cypress.Commands.add('joinQueue', (playerId) => {
  return requestGameApi('POST', '/queue/players', 200, { playerId });
});

/** Create players with fresh IDs that are free to join the queue (a game is needed to create them). */
Cypress.Commands.add('createFreePlayers', () => {
  return cy.createGame().then((game) => {
    return cy.cleanupGame(game).then(() => game.playerIds);
  });
});

/** Select a player on Home, as the user does with "Playing as". */
Cypress.Commands.add('selectHomePlayer', (playerId) => {
  cy.contains('label', 'Playing as').find('select').select(String(playerId));
});
