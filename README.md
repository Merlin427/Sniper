# Next Round

Technical interview practice for ASP.NET Core, C#, SQL Server and JavaScript. A static site with no accounts and no tracking. It works offline.

- **Learn:** short lessons with code and likely follow-up questions.
- **Practice:** spaced repetition over multiple-choice, "what does it print", "find the bug", "review the AI's code" and answer-out-loud questions.
- **Timed tests**, and **mock interviews** you score against key points. You can copy your typed answers as a prompt for Claude to grade.
- **Write code:** SQL and JavaScript exercises that run and get checked in the browser. SQL runs on SQLite, with a few common T-SQL spellings translated.

Progress is stored in your browser on your own device. Settings has a backup you can save and load.

## Publish on GitHub Pages

Settings > Pages > Deploy from a branch, then `main` and `/ (root)`.

After any change, edit `VERSION` in `sw.js`, or phones will keep showing the old version. Lessons, questions and exercises are all in `content.js`.

## Credits

[sql.js](https://github.com/sql-js/sql.js) (MIT license, see `sql-js-LICENSE.txt`).
