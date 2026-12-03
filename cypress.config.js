import { defineConfig } from 'cypress';

// Ρυθμίσεις Cypress για τα E2E tests του frontend (task #23).
// Πριν τα tests πρέπει να τρέχουν το backend (http://127.0.0.1:3000) και το frontend (npm run dev).
// Οι διευθύνσεις αλλάζουν με CYPRESS_BASE_URL και CYPRESS_API_URL.
export default defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || 'http://localhost:5173',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    expose: {
      apiUrl: (process.env.CYPRESS_API_URL || 'http://127.0.0.1:3000').replace(/\/+$/, ''),
    },
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 8000,
    video: false,
  },
});
