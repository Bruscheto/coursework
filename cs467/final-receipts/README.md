| Receipts | Group project task board |
| --- | --- |
| [Public board](app/page.jsx) | Update a demo task, log a contribution with a proof link, and filter entries by task. Use fictional data. |
| [Private teams](teams.mjs) | Create a team or join by invite code. The [team page](views/team.handlebars) lists each member’s contributions and links. |
| [Server](app.mjs) | Express serves the Next.js board, the [API](api.mjs), and the Handlebars team pages. [Mongoose](db.mjs) stores users, teams, tasks, and contributions. |
| Requirements | Node.js 22.23.5+ on 22.x, 24.x, or 26+ and a local MongoDB server. |
| Setup | From this directory, run `npm ci` and `cp .env.example .env`. Check that `DSN` points to the local demo database before running `npm run seed`. |
| Run | Start with `npm run dev`, then open the [board](http://localhost:3000/) or [private teams](http://localhost:3000/teams). |
| Tests | `npm run test:unit` checks the schemas. `npm test` also runs the [integration tests](test/tasks.test.mjs) with a temporary database and requires `mongod` on PATH. |
| Production | Run `npm run build`, set `DSN` and a random `SESSION_SECRET`, then run `npm start`. |
| AI assistance | Codex helped with implementation, including the [contribution form](app/ContributionForm.jsx), tests, and documentation. |
