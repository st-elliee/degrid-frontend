// Task #25. Happy path 1: Home → Game board → Challenge.
// Ο παίκτης μπαίνει στο game του, ζητά ελεύθερο κελί με έγκυρες συντεταγμένες, απαντά σωστά και το κελί γίνεται δικό του.
describe('Happy path 1: move in a game', () => {
  let game;

  beforeEach(() => {
    game = undefined;
    // Παίκτες 1–48 ώστε ο πρώτος να επιλέγεται στο Home. Ο πρώτος παίζει πρώτος.
    cy.findFreePlayers(4).then((ids) => {
      return cy.createGame({ players: ids.map((playerId) => ({ playerId })) });
    }).then((createdGame) => {
      game = createdGame;
      return cy.setTurnOrder(game.gameId, game.playerIds);
    });
  });

  afterEach(() => {
    if (game) return cy.cleanupGame(game);
  });

  it('acquires a free cell after a correct answer', () => {
    const { gameId, playerIds } = game;
    const playerId = playerIds[0];
    const apiUrl = Cypress.expose('apiUrl');

    // Home: επιλογή παίκτη και επιστροφή στο game του.
    cy.visit('/', { onBeforeLoad: (window) => window.localStorage.clear() });
    cy.selectHomePlayer(playerId);
    cy.contains('button', `Back to game #${gameId}`).click();
    cy.location('pathname').should('eq', `/game/${gameId}`);

    // Game board: ελεύθερο κελί, εκτός περιμέτρου (εκεί είναι τα αρχικά κελιά των παικτών).
    cy.request(`${apiUrl}/games/${gameId}/grid`).its('body.data.cells').then((cells) => {
      const cell = cells.find((c) => c.owner === null && c.row === 5 && c.column === 4);
      expect(cell, 'free cell (4, 5)').to.exist;
      cy.wrap(cell).as('cell');
    });

    cy.get('@cell').then((cell) => {
      cy.get('input[placeholder="x value , y value"]').should('be.enabled').type(`${cell.column} , ${cell.row}`);
    });
    cy.contains('button', 'Request cell').click();
    cy.contains('[role="alertdialog"] h2', 'The coordinates have been approved.').should('be.visible');

    // Challenge: απάντηση με βάση την ερώτηση.
    cy.location('pathname').should('match', new RegExp(`^/game/${gameId}/challenge/\\d+$`));
    cy.fixture('challenges.json').then(({ answers }) => {
      cy.get('#challenge-question').invoke('text').then((question) => {
        const answer = answers[question.trim()];
        expect(answer, `answer for "${question}"`).to.be.a('string');
        cy.contains('button.challenge-option', new RegExp(`^${answer}$`)).click();
      });
    });

    // Πίσω στο game board με το αποτέλεσμα.
    cy.location('pathname').should('eq', `/game/${gameId}`);
    cy.get('.result-toast').should('contain', 'CONGRATULATIONS!').and('contain', 'The cell is yours.');

    cy.get('@cell').then((cell) => {
      cy.request(`${apiUrl}/games/${gameId}/grid`)
        .its('body.data.cells')
        .then((cells) => expect(cells[cell.cellId - 1].owner, 'cell owner').to.equal(playerId));
    });
  });
});
