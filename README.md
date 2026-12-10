# Ninnio parent survey

A static survey page (GitHub Pages) that sends answers to a Google Sheet through a small Apps Script, plus a live results page.

- `index.html` – the survey (EN + RU, `?lang=ru`). Progress is kept on the device; answers that fail to send are retried when the phone is back online.
- `results.html` – live charts of all answers. Country, stories and emails are never shown there.
- `questions.js` – all questions. Ids become Sheet columns; adding an option or a question needs no other change.
- `apps-script/Code.gs` – the Sheet side.
- `?demo` on either page shows sample data, clearly marked, to look at the charts before launch.
- `?src=reddit` (any word) is saved with the answer, so you can tell where people came from.

## Connect the Google Sheet (once, ~3 minutes)
1. Create a Google Sheet, e.g. "Ninnio survey answers".
2. Extensions → Apps Script. Replace the code with `apps-script/Code.gs`, save.
3. Deploy → New deployment → type **Web app**. Execute as **Me**, Who has access **Anyone**. Authorise.
4. Copy the web app URL (ends in `/exec`) into `config.js` → `ENDPOINT`, commit, push.

After editing `Code.gs`, use Deploy → Manage deployments → edit → New version, so the URL stays the same.
