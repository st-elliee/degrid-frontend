// Task #26. Happy path 2: Home → Queue → Game board.
// Ο παίκτης μπαίνει στην ουρά από το Home. Όταν η ουρά φτάσει τους 4 παίκτες ξεκινά το game.
describe('Happy path 2: queue and game start', () => {
  let playerId;

  beforeEach(() => {
    playerId = undefined;
    cy.findFreePlayers(1).then(([id]) => {
      playerId = id;
    });
  });

  afterEach(() => {
    if (!playerId) return undefined;
    // Καθαρισμός του game που δημιούργησε η ουρά, ακόμη κι αν το test σταμάτησε πριν το game board.
    return cy.request(`${Cypress.expose('apiUrl')}/games`).its('body.data').then((games) => {
      const started = games.find((g) => g.status !== 'finished' && g.players.some((p) => p.playerId === playerId));
      if (started) return cy.cleanupGame({ gameId: started.gameId, playerIds: started.players.map((p) => p.playerId) });
      // Δεν ξεκίνησε game: ο παίκτης βγαίνει από την ουρά.
      return cy.exitGame(playerId);
    });
  });

  it('joins the queue from Home and moves to the game board when the game starts', () => {
    cy.visit('/', { onBeforeLoad: (window) => window.localStorage.clear() });
    cy.selectHomePlayer(playerId);
    cy.contains('button', 'Join Game Queue').click();

    // Queue: ο παίκτης εμφανίζεται στη λίστα ως "(Me)".
    cy.location('pathname').should('eq', '/queue');
    cy.get('ul[aria-label="Players in the queue"]').should('contain', '(Me)');

    // Συμπλήρωση της ουράς ως τους 4 με νέους test παίκτες.
    cy.request(`${Cypress.expose('apiUrl')}/queue/players`).its('body.data.count').then((count) => {
      // Αν η ουρά είχε ήδη 3 παίκτες, το game ξεκίνησε με τη δική μας είσοδο.
      const missing = 4 - count;
      if (missing <= 0) return;
      cy.createFreePlayers().then((ids) => {
        cy.wrap(ids.slice(0, missing)).each((id) => cy.joinQueue(id));
      });
    });

    // Το game ξεκινά και ο παίκτης μεταφέρεται στο game board.
    cy.contains('.game-starts', 'THE GAME STARTS NOW!').should('be.visible');
    cy.location('pathname', { timeout: 10000 }).should('match', /^\/game\/\d+$/);
    cy.get('.game-grid').should('be.visible');
    cy.get('.leaderboard').should('contain', '(Me)');
  });
});
