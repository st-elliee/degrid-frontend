# Degrid frontend

React (Vite) frontend του παιχνιδιού **Degrid**, ενός πολυπαικτικού στρατηγικού παιχνιδιού με σειρές σε grid 16×16.
Οι παίκτες μπαίνουν σε ουρά (4 έως 36), δημιουργείται game, και ο καθένας με τη σειρά του ζητά ένα cell, απαντά σε
ερώτηση μέσα σε χρονικό όριο και, αν απαντήσει σωστά, κερδίζει το cell. Στόχος είναι η κατάκτηση των τεσσάρων
κεντρικών cells.

Το frontend επικοινωνεί με το backend ([degrid-backend](https://github.com/st-elliee/degrid-backend)) μέσω HTTP
(axios). Δεν προσομοιώνονται απαντήσεις: όλα τα δεδομένα έρχονται από το backend.

## Deployed εκδοχή

| | URL |
|---|---|
| Frontend (Render Static Site) | https://degrid-frontend-4kek.onrender.com |
| Backend API (Render Web Service) | https://degrid-backend-z6om.onrender.com/games |
| Swagger του backend | https://degrid-backend-z6om.onrender.com/api-docs/ |

Το backend τρέχει σε free plan του Render και κοιμάται μετά από αδράνεια. Το πρώτο αίτημα μπορεί να αργήσει περίπου
50 δευτερόλεπτα. Η ρίζα του backend (`/`) δεν έχει route και επιστρέφει 404. Δοκίμασε το `/games` ή το Swagger. Τα δεδομένα του backend είναι στη μνήμη και χάνονται σε κάθε επανεκκίνηση.

## Απαιτήσεις

- Node.js 22.12 ή νεότερο, με npm.
- Το backend (degrid-backend) να τρέχει στο `http://127.0.0.1:3000`.

## Γρήγορη εκκίνηση

Χρειάζονται δύο τερματικά.

**1. Backend** (στο repo `degrid-backend`):

```text
npm install
printf "TURN_SECONDS=3600\nINACTIVITY_SECONDS=3600\n" > .env
npm start
```

Το `.env` είναι προαιρετικό αλλά **συνιστάται για δοκιμή**. Χωρίς αυτό η σειρά κάθε παίκτη διαρκεί 60 δευτερόλεπτα και
το backend αφαιρεί όποιον δεν κάνει καμία κίνηση μέσα σε 300 δευτερόλεπτα. Επειδή στη δοκιμή παίζει συνήθως μόνο ένας
παίκτης, οι υπόλοιποι αφαιρούνται και το mock game αδειάζει.

**2. Frontend** (σε αυτό το repo):

```text
npm install
cp .env.example .env
npm run dev
```

Η εφαρμογή ανοίγει στο `http://localhost:5173`. Για παραγωγικό build: `npm run build` και `npm run preview`.

Αν στο backend έβαλες `TURN_SECONDS=3600`, βάλε το ίδιο και στο `.env` του frontend (`VITE_TURN_SECONDS=3600`).

## Ρυθμίσεις (`.env`)

| Μεταβλητή | Προεπιλογή | Χρήση |
|---|---|---|
| `VITE_API_URL` | `http://127.0.0.1:3000` | Διεύθυνση του backend, χωρίς `/api` στο τέλος. |
| `VITE_TURN_SECONDS` | `60` | Διάρκεια σειράς **μόνο για το χρονόμετρο που εμφανίζεται** στο game board. Να είναι ίδια με το `TURN_SECONDS` του backend. Δεν επηρεάζει το backend. |

## Πώς δοκιμάζεται

### Ο παίκτης και η αρχική οθόνη

Δεν υπάρχει login. Στην αρχική οθόνη (Home) ο χρήστης διαλέγει από τη λίστα **Playing as** έναν από τους 48 παίκτες του
backend (IDs 1–48). Η επιλογή παίζει το ρόλο της σύνδεσης και αποθηκεύεται στο `localStorage` του browser. Κάθε browser
είναι ένας παίκτης.

### Αρχικά δεδομένα του backend

| Παίκτες | Κατάσταση | Τι δοκιμάζεται |
|---|---|---|
| 1–4 | Βρίσκονται ήδη στο game 1 (σε εξέλιξη) | Game board, challenge, προφίλ, forfeit. Στο Home εμφανίζεται το κουμπί **Back to game**. |
| 5, 6 | Βρίσκονται ήδη στην ουρά | Οθόνη ουράς. Το Join Game Queue δίνει σφάλμα 409 (είναι ήδη στην ουρά). |
| 7–48 | Ελεύθεροι | Είσοδος στην ουρά με **Join Game Queue**. |

Όλα τα δεδομένα είναι στη μνήμη του backend. Με κάθε επανεκκίνηση του backend επανέρχονται στην αρχική κατάσταση.

### Σενάριο 1: κανονική κίνηση (game 1)

1. Στο Home επίλεξε **Player 1** και πάτα **Back to game #1**.
2. Στο game board ο Player 1 έχει τη σειρά. Γράψε συντεταγμένες στη μορφή `x , y` (στήλη, γραμμή, τιμές 1–16), για
   παράδειγμα `4 , 6`, και πάτα **Request cell**. Εναλλακτικά κάνε κλικ σε ελεύθερο cell του grid.
3. Στο challenge διάλεξε μια απάντηση. Η σωστή απάντηση σου δίνει το cell (αυξάνεται ο αριθμός στο leaderboard). Η λάθος
   απάντηση ή η λήξη του χρόνου δεν δίνουν cell. Και στις τρεις περιπτώσεις η σειρά περνά στον επόμενο παίκτη.
4. Με **Edit** ή **Profile** ανοίγει το modal προφίλ: αλλαγή ονόματος, γλώσσας και προαιρετικά avatar (PNG, JPEG, GIF
   ή WebP έως 1 MB).
5. Το **forfeit current game** αφαιρεί τον παίκτη από το game. Δοκίμασέ το τελευταίο.

Για άκυρες συντεταγμένες (π.χ. `20 , 3`) εμφανίζεται το μήνυμα «The coordinates have NOT been approved».

### Σενάριο 2: δύο παίκτες ταυτόχρονα

Οι υπόλοιποι παίκτες του game παίζουν με τη σειρά τους. Για να παίξεις ως Player 2, επίλεξέ τον στο Home και πάτα **Back
to game**. Για να δεις δύο παίκτες ταυτόχρονα, άνοιξε το δεύτερο παίκτη σε **παράθυρο ανώνυμης περιήγησης**. Τα δύο
tabs του ίδιου παραθύρου μοιράζονται το `localStorage`, οπότε το ένα θα αλλάζει τον παίκτη του άλλου.

### Σενάριο 3: ουρά και δημιουργία game

1. Στο Home επίλεξε έναν ελεύθερο παίκτη (π.χ. **Player 9**) και πάτα **Join Game Queue**. Στην ουρά εμφανίζονται οι
   παίκτες 5, 6 και ο επιλεγμένος, με το «(Me)», ο μετρητής και ο χρόνος που απομένει.
2. Για να ξεκινήσει game χρειάζονται τουλάχιστον 4 παίκτες. Πρόσθεσε άλλους τρεις σε τρίτο τερματικό:

   ```text
   for i in 10 11 12; do curl -s -X POST http://127.0.0.1:3000/queue/players -H "Content-Type: application/json" -d "{\"playerId\":$i}"; done
   ```

3. Σε λίγα δευτερόλεπτα εμφανίζεται «THE GAME STARTS NOW!» και ο παίκτης μεταφέρεται στο game board του νέου game.
4. Με το **Exit** ο παίκτης φεύγει από την ουρά και επιστρέφει στο Home.

Στο νέο game οι παίκτες παίζουν με τη σειρά. Ο παίκτης που δεν έχει σειρά βλέπει «Waiting for … to play…» και το κουμπί
Request cell είναι απενεργοποιημένο.

Στο game που δημιουργείται από την ουρά, πρώτος παίζει ο παίκτης που μπήκε πρώτος στην ουρά (π.χ. ο 5).

### Γνωστοί περιορισμοί

- Τα endpoints του προφίλ του backend δουλεύουν μόνο για παίκτες που ανήκουν ήδη σε game. Γι' αυτό το **Edit profile**
  στην ουρά είναι ανενεργό μέχρι να δημιουργηθεί το game.
- Το endpoint ανταλλαγής cells (`inputcoordinates`) δεν μεταφέρει ιδιοκτησία και δεν έχει οθόνη στο frontend.
- Το avatar των παικτών προέρχεται από εξωτερική υπηρεσία εικόνων. Αν δεν φορτώσει, εμφανίζονται τα αρχικά του ονόματος.

## E2E tests (Cypress)

Τα tests βρίσκονται στο `cypress/e2e/` (αρχεία `*.cy.js`) και οι ρυθμίσεις στο `cypress.config.js`.

Πριν τα tests πρέπει να τρέχουν το backend και το frontend (`npm run dev`), όπως στη Γρήγορη εκκίνηση.

```text
npx cypress install   # μία φορά: κατεβάζει το Cypress αν το npm δεν έτρεξε το install script του
npm run cypress:open  # γραφικό περιβάλλον, επιλογή και εκτέλεση tests
npm run cypress:run   # όλα τα tests headless στο τερματικό
```

| Μεταβλητή | Προεπιλογή | Χρήση |
|---|---|---|
| `CYPRESS_BASE_URL` | `http://localhost:5173` | Διεύθυνση του frontend. |
| `CYPRESS_API_URL` | `http://127.0.0.1:3000` | Διεύθυνση του backend. Στα tests: `Cypress.expose('apiUrl')`. |

Το `cypress/e2e/smoke.cy.js` ελέγχει μόνο ότι απαντά το backend και ότι φορτώνει η αρχική οθόνη.

### Σενάρια E2E και οθόνες

| Σενάριο | Αρχείο | Οθόνες |
|---|---|---|
| Happy path 1: κίνηση σε game (#25) | `happy-path-game.cy.js` | Home → Game board → Challenge |
| Happy path 2: ουρά και έναρξη game (#26) | `happy-path-queue.cy.js` | Home → Queue → Game board |
| Unhappy path: άκυρες συντεταγμένες (#27) | `unhappy-path.cy.js` | Game board |

Μαζί τα σενάρια καλύπτουν και τις 4 οθόνες (Home, Queue, Game board, Challenge). Τα `smoke.cy.js` και `helpers.cy.js`
ελέγχουν τη σύνδεση με το backend και τα βοηθητικά commands. Κάθε test καθαρίζει τα δεδομένα που δημιουργεί και
μπορεί να τρέχει επαναλαμβανόμενα, τοπικά αλλά και απέναντι στο deployed backend.

Για εκτέλεση απέναντι στο deployed backend:

```text
VITE_API_URL=https://degrid-backend-z6om.onrender.com npm run dev
CYPRESS_API_URL=https://degrid-backend-z6om.onrender.com npm run cypress:run
```


### Βοηθητικά για τα E2E tests (#24)

Τα commands φορτώνονται αυτόματα από το Cypress και χρησιμοποιούν το `CYPRESS_API_URL`.
Κράτησε το αποτέλεσμα της δημιουργίας πριν ορίσεις τη σειρά, ώστε το `afterEach` να μπορεί
να καθαρίσει το παιχνίδι ακόμη κι αν αποτύχει ο ορισμός της σειράς ή ένας έλεγχος του test.

```js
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
```

- Το `cy.createGame({ players, language, maxPlayers })` δέχεται προαιρετικές ρυθμίσεις και επιστρέφει
  `{ gameId, playerIds }`. Από προεπιλογή το API εκχωρεί νέα IDs σε τέσσερις παίκτες.
  Για flows που επιλέγουν παίκτη από το Home (IDs 1–48), πέρασε αντικείμενα `{ playerId }`
  μόνο για παίκτες δεσμευμένους για τα tests και διαθέσιμους στο συγκεκριμένο backend.
- Το `cy.setTurnOrder(gameId, playerIds)` δέχεται προαιρετικά συγκεκριμένη σειρά με όλα τα IDs,
  μία φορά το καθένα. Χωρίς δεύτερο όρισμα χρησιμοποιεί τη σειρά του παιχνιδιού.
- Το `cy.forfeitGame(gameId, playerId)` αφαιρεί έναν παίκτη από το παιχνίδι.
  Το `cy.exitGame(playerId)` αφαιρεί τον παίκτη από τα παιχνίδια και την ουρά.
  Χρησιμοποίησε το exit μόνο για δικούς σου test παίκτες.
- Το `cy.cleanupGame(game)` επαναλαμβάνει το forfeit για όλους τους παίκτες του παιχνιδιού.
  Μπορεί να ξανακληθεί αν έχουν ήδη αποχωρήσει. Το backend διατηρεί τις εγγραφές του παιχνιδιού
  και των παικτών στη μνήμη μετά την αποχώρηση.

Το `cypress/e2e/helpers.cy.js` ελέγχει τα commands με πραγματικές κλήσεις στο API.
Για εκτέλεση σε deployed περιβάλλον όρισε το `CYPRESS_BASE_URL` και το `CYPRESS_API_URL`
στις αντίστοιχες διευθύνσεις και χρησιμοποίησε backend όπου επιτρέπονται test δεδομένα.

### Happy paths (#25, #26)

- `cypress/e2e/happy-path-game.cy.js` (#25): δημιουργεί game με 4 ελεύθερους παίκτες από τους 1–48 και ο πρώτος
  επιλέγεται στο Home. Μετά: **Back to game** → συντεταγμένες `4 , 5` → approved → challenge → σωστή απάντηση →
  «CONGRATULATIONS!». Στο τέλος ελέγχει μέσω API ότι το κελί ανήκει στον παίκτη.
- `cypress/e2e/happy-path-queue.cy.js` (#26): ένας ελεύθερος παίκτης μπαίνει στην ουρά από το Home και εμφανίζεται ως
  «(Me)». Το test συμπληρώνει την ουρά ως τους 4 με νέους test παίκτες μέσω API → «THE GAME STARTS NOW!» → game board.
  Αν στην ουρά υπάρχουν ήδη παίκτες (π.χ. οι 5 και 6 του seed), μπαίνουν στο ίδιο game και αφαιρούνται στον καθαρισμό.
- Οι σωστές απαντήσεις είναι στο `cypress/fixtures/challenges.json`, γιατί το API δεν τις επιστρέφει. Αν αλλάξουν οι
  ερωτήσεις στο `degrid-backend/models/Challenge.js`, πρέπει να ενημερωθεί και το fixture.
- Επιπλέον commands: `cy.findFreePlayers(count)` (παίκτες 1–48 εκτός game και ουράς, από το 48 προς τα κάτω),
  `cy.selectHomePlayer(playerId)`, `cy.joinQueue(playerId)` και `cy.createFreePlayers()` (4 νέοι παίκτες εκτός game).

## Οθόνες και endpoints

| # | Οθόνη | Αρχείο | Mockups | Endpoints του backend |
|---|---|---|---|---|
| 1 | Home | `src/pages/HomePage.jsx` | M-1 | `POST /queue/players`, `GET /games` |
| 2 | Queue lobby | `src/pages/QueuePage.jsx` | M-2, M-4, M-5, M-6 | `GET /queue/players`, `GET /games`, `PUT /players/{playerId}/exit` |
| 3 | Game board | `src/pages/GameBoardPage.jsx` | M-3, M-7, M-8 | `GET /games/{gameId}/grid`, `GET /games/{gameId}/turn`, `GET /games/{gameId}/players`, `GET /games`, `POST /games/{gameId}/players/{playerId}/validate-input`, `PUT /games/{gameId}/players/{playerId}/cells/{cellId}`, `PUT /games/{gameId}/players/{playerId}/forfeit` |
| 4 | Challenge | `src/pages/ChallengePage.jsx` | M-13, M-9, M-10, M-11 | `GET /games/{gameId}/challenges/{challengeId}`, `POST /games/{gameId}/players/{playerId}/challenge-answer` |
| 5 | Edit profile (modal) | `src/components/EditProfileModal.jsx` | M-2 | `GET /games/{gameId}/players/{playerId}`, `PUT /games/{gameId}/players/{playerId}/profile` |

Συνολικά το frontend χρησιμοποιεί 14 διαφορετικά endpoints του backend. Οι οθόνες υλοποιήθηκαν στα tasks #13 (Home,
Queue), #14 (Game board), #15 (Challenge) και #16 (Edit profile).

## Συμπεριφορά της εφαρμογής

- **Ανανέωση:** το game board ανανεώνει grid, σειρά και leaderboard κάθε 3 δευτερόλεπτα. Η ουρά ανανεώνεται κάθε 3
  δευτερόλεπτα.
- **Heartbeat:** το game board καλεί `GET /games/{gameId}/players/{playerId}` κάθε 45 δευτερόλεπτα, ώστε ο παίκτης που
  έχει ανοιχτό browser να μη θεωρηθεί αδρανής από το backend.
- **Σειρά:** το Request cell είναι ενεργό μόνο όταν είναι η σειρά του παίκτη. Στο challenge ο χρόνος μετρά αντίστροφα από
  το `timeLimit` που επιστρέφει το backend. Όταν λήξει, το frontend στέλνει κενή απάντηση για να λάβει το αποτέλεσμα.
- **Ήχοι (user stories S-1 και S-4):** παράγονται με το Web Audio API, χωρίς αρχεία ήχου. Παίζει ήχος επιτυχίας όταν ο
  παίκτης κερδίζει το κελί και "clown sound" όταν η απάντηση είναι λάθος ή λήξει ο χρόνος. Στην ουρά παίζει μουσική από τη
  στιγμή που εμφανίζεται το μήνυμα "Not Enough Players in the Queue!" μέχρι να ξεκινήσει το game (στο backend εμφανίζεται μετά από `QUEUE_SECONDS`, προεπιλογή 360 δευτ.· για γρήγορη δοκιμή βάλε `QUEUE_SECONDS=10` στο `.env` του backend). Το εικονίδιο μουσικής πάνω δεξιά ανοίγει και κλείνει τον ήχο.
- **Σφάλματα:** κάθε οθόνη δείχνει το μήνυμα που επιστρέφει το backend (400, 404, 409, `TURN_CONFLICT`) και κατάσταση
  φόρτωσης.
- **Έλεγχοι φορμών:** συντεταγμένες 1–16, υποχρεωτικό όνομα και γλώσσα στο προφίλ, τύπος και μέγεθος του avatar.

## Δομή

```text
src/
  api/          axios client και μέθοδοι ανά resource (queue, games, players, grid, challenges, turns)
  components/   Avatar, CountdownRing, EditProfileModal, ErrorMessage, GameGrid, GameStatusBadge, Layout,
                Leaderboard, Loader, Logo, MusicIcon
  context/      PlayerContext: τρέχων παίκτης (playerId), game (gameId) και γλώσσα προφίλ
  hooks/        usePlayer, usePolling, useCountdown
  pages/        μία οθόνη ανά αρχείο
  router/       διαδρομές (AppRoutes.jsx)
  styles/       μεταβλητές CSS και στυλ ανά οθόνη
  utils/        σταθερές, validators, βοηθητικά για cells και games, ήχοι (sounds.js)
```

## Κανόνες για την ομάδα

- Οι κλήσεις στο backend γίνονται **μόνο** από το `src/api/`. Οι οθόνες καλούν τις μεθόδους του
  (`import { getGrid } from '../api'`).
- Κάθε μέθοδος του API επιστρέφει `{ data, message }`. Σε σφάλμα πετά `ApiError` με το μήνυμα του backend
  (`error.message`, `error.status`, `error.code`), που εμφανίζεται με το component `ErrorMessage`.
- Ο παίκτης επιλέγεται στο Home και κρατιέται στο `PlayerContext` (και στο `localStorage`).
  Χρήση: `const { playerId, gameId, setGameId } = usePlayer()`.
- Το `PUT .../profile` στέλνεται ως `multipart/form-data` (το χειρίζεται η `updateProfile`).
- Το `GET .../challenges/{challengeId}` θέλει υποχρεωτικά το `playerId` (το χειρίζεται η `getChallenge`).
- `cellId = (row - 1) * 16 + column`. Βοηθητικά στο `src/utils/cells.js`.

## Branches

- `main`: η τελική έκδοση.
- Ένα branch ανά μέλος της ομάδας (`dev-elisavet`, `dev-sotiris`, `dev-anastasia`). Οι αλλαγές περνούν στο `main` με
  Pull Request.

## CI/CD (GitHub Actions + Render)

Το workflow `.github/workflows/ci.yml` τρέχει σε push στο `main`, σε κάθε pull request και χειροκίνητα.

- **`ci`**: `npm ci`, build με `VITE_API_URL` προς το deployed backend, και τα Cypress E2E tests (`cypress-io/github-action`)
  πάνω στο build (`vite preview`) απέναντι στο deployed backend (`CYPRESS_API_URL`). Πριν τα tests ξυπνά το backend
  (το free Render κοιμάται). Σε αποτυχία ανεβαίνουν τα screenshots ως artifact.
- **`cd`**: τρέχει μόνο στο `main` και μόνο αν πέρασε το `ci`. Ενεργοποιεί το deploy του Static Site στο Render.
  Το Auto-Deploy του Render είναι κλειστό, άρα το deploy γίνεται μόνο από εδώ.

Secrets του repo (Settings → Secrets and variables → Actions): `RENDER_SERVICE_ID` (το `srv-...` του Static Site) και `RENDER_API_KEY`.
Προαιρετικά, το repository variable `BACKEND_URL` αλλάζει το backend των tests (default το deployed backend της ομάδας).
