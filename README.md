# web_lab

A Spanish-language React lab with a demo sign-in and four practice tools. It uses Vite and Tailwind CSS. The form uses React Hook Form and Zod.

## Run locally

Install Node.js 22.12 or later with npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Sign in with `estudiante` and `vector123`. This is a simulated login for classroom use.

## Activity dashboard

After sign-in, use the four tool cards to start a task or return to a draft. The dashboard shows the latest results, the most recent query and a timestamped list of the last five actions in this session.

Switch between **Acumulado** (all sessions in this browser) and **Esta sesión** (since the latest login). The counters, bars and completion ring follow the selected period.

- **Operations** include successful sums and completed calculator steps. Reusing a result, entering a digit or dividing by zero does not add an operation.
- **API queries** include filtered responses, empty results and additional pages. Opening the initial catalogue, cancelling a request or receiving a server error does not increase the count.
- **Practices** count saved records. Editing a record updates its completion status without adding another practice.
- **Progress** is the percentage of saved practices marked complete. It starts at zero.

Only five counters are stored under `web_lab.activity.v1` in localStorage. The demo shares these totals across logins in the same browser profile and origin. Names, comments, search terms, arithmetic results and drafts stay in memory. If storage is unavailable, the dashboard shows a warning and continues tracking the current session.

Choose **Borrar estadísticas** and confirm to reset both periods and the recent activity list. This keeps the current journal, draft and calculation histories. Saving a practice again after a reset counts it once towards the new totals.

## Practice tools

| Tool | What to try |
| --- | --- |
| Addition | Add two signed decimals or numbers in scientific notation. Select a previous result to use it as the first input. |
| Calculator | Chain operations in input order. Use the on-screen keys or type digits, `+`, `-`, `*`, `/`, `%` and either decimal separator. Press `=` or Enter to evaluate, Backspace to delete a digit and Escape to reset. Enter activates a focused button. |
| Character search | Search the [Rick and Morty API](https://rickandmortyapi.com/documentation/#filter-characters) by name and status. Browse pages, open a character and return to the same results. Internet access is required. |
| Practice form | Record the tool, difficulty, observations and completion status. Review and edit entries, track progress and download the session as JSON. |

The two arithmetic tools each retain their ten most recent calculations. Returning to the dashboard keeps these histories and any draft or submitted practices in memory. Sign-out and reload clear the session. Download submitted practices before leaving if you need a copy. The download contains student names and comments.

## Implementation

- `src/main.jsx` uses React Activity to preserve the arithmetic tools and form while the dashboard is open. Leaving character search unmounts it and cancels pending work.
- `src/LabContext.jsx` shares state and actions across the authenticated screens. The reducer in `src/activity.js` updates counters alongside the existing calculator and practice reducers. `ActivityCharts.jsx` renders the charts with CSS and inline SVG.
- `src/arithmetic.js` aligns decimal places with BigInt for addition. The calculator uses the existing 12-significant-digit formatting in `src/calculator.js`.
- `src/pages/CharacterSearch.jsx` waits four seconds after the last name edit before requesting results. A new edit cancels the previous timer and request. Page changes and retries run immediately. A status change resets pagination and respects any pending name edit. Requests time out after ten seconds.
- `src/practice.js` defines the form schema and journal reducer. Editing replaces the selected record. Cancelling leaves saved records intact.
- Shared controls, fields and forms live in `src/atoms`, `src/molecules` and `src/organisms`. The layout and screens live in `src/templates` and `src/pages`.

## Verification

```sh
npm test
npm run build
```

Node's test runner covers arithmetic, search timing with a simulated clock, API responses, form validation, journal updates and JSON export. Vite loads the JSX screens for server-side rendering checks. The tests run offline. The production build is written to `dist/`.

### Browser checks

1. Try incorrect credentials, then sign in with the demo account.
2. Add `9007199254740992` and `1`. Expect `9007199254740993`. Reuse the result and check that the second input clears.
3. Enter `2 + 3 * 4 =`. Expect `20` and two history entries. Reset the display and reuse the first intermediate result.
4. Type `Mo`, pause for three seconds and finish typing `Morty`. Confirm in the network panel that only the final name is requested after four more seconds. Filter by status, change page and open a character. Return to the results and check the page and focus.
5. Start a practice, visit the calculator and return to the draft. Save two practices, edit the first and verify that the exported JSON still has two records.
6. Compare the dashboard with the actions above. Check that editing a practice changes progress without increasing the number of records.
7. Sign out and sign in again. Check that the journal, recent actions and session counters are empty while the cumulative totals remain.
8. On a test profile, cancel the statistics reset and verify that the totals remain. Confirm the reset and reload to verify that the totals are cleared.
