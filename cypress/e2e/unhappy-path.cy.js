describe('Game board unhappy path', () => {
  let game;

  beforeEach(() => {
    game = undefined;
    cy.createGame().then((createdGame) => {
      game = createdGame;
      return cy.setTurnOrder(game.gameId);
    });
  });

  afterEach(() => {
    if (game) return cy.cleanupGame(game);
  });

  it('rejects coordinates outside the board and lets the player try again', () => {
    const { gameId, playerIds } = game;
    const gamePath = `/game/${gameId}`;
    const coordinatesInput = 'input[placeholder="x value , y value"]';

    cy.visit(gamePath, {
      onBeforeLoad(window) {
        // Seed the session with the API-created player whose turn starts the game.
        window.localStorage.setItem('degrid.session', JSON.stringify({
          gameId,
          playerId: playerIds[0],
          language: 'en',
        }));
      },
    });

    for (const coordinates of ['0 , 1', '1 , 17']) {
      cy.get(coordinatesInput).should('be.enabled').type(coordinates);
      cy.contains('button', 'Request cell').click();

      cy.get('[role="alertdialog"]').within(() => {
        cy.contains('h2', 'The coordinates have NOT been approved.').should('be.visible');
        cy.contains('Write the coordinates as "x , y" with values from 1 to 16.').should('be.visible');
        cy.contains('button', 'Input new coordinates').click();
      });

      cy.get('[role="alertdialog"]').should('not.exist');
      cy.get(coordinatesInput).should('have.value', '');
      cy.location('pathname').should('eq', gamePath);
    }
  });
});
