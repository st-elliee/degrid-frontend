// Έλεγχος ότι το Cypress, το frontend και το backend είναι στημένα σωστά.
describe('Smoke', () => {
  it('backend απαντά', () => {
    cy.request(`${Cypress.expose('apiUrl')}/games`).its('status').should('eq', 200);
  });

  it('η αρχική οθόνη φορτώνει', () => {
    cy.visit('/');
    cy.contains('h1', 'DeGrid');
    cy.contains('Playing as');
  });
});
