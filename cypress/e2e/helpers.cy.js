describe('Cypress API helpers', () => {
  let game;

  beforeEach(() => {
    game = undefined;
    cy.createGame().then((createdGame) => {
      game = createdGame;
    });
  });

  afterEach(() => {
    if (game) return cy.cleanupGame(game);
  });

  it('creates a game and initializes or changes the turn order', () => {
    expect(game.gameId).to.be.a('number');
    expect(new Set(game.playerIds).size).to.equal(4);

    cy.setTurnOrder(game.gameId).its('turnOrder').should('deep.equal', game.playerIds);

    const reversedOrder = [...game.playerIds].reverse();
    cy.setTurnOrder(game.gameId, reversedOrder).its('turnOrder').should('deep.equal', reversedOrder);
  });

  it('forfeits and exits players and allows repeated cleanup', () => {
    const [first, second] = game.playerIds;

    cy.forfeitGame(game.gameId, first).its('inGame').should('equal', false);
    cy.exitGame(second).its('inGame').should('equal', false);
    cy.cleanupGame(game);
    cy.cleanupGame(game);

    const apiUrl = Cypress.expose('apiUrl');
    cy.request(`${apiUrl}/games`).its('body.data').should((games) => {
      const data = games.find(({ gameId }) => gameId === game.gameId);
      expect(data, 'created game').to.exist;
      expect(data.status).to.equal('finished');
      expect(data.players).to.be.empty;
    });
  });
});
