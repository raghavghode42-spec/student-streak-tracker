# Student Streak Tracker ⚡

A lightweight web app that helps students build daily habits and never miss a
hackathon deadline. Track your Problem of the Day (POTD), cybersecurity rooms,
cloud learning, and open-source contributions — one check-in at a time.

Built for the **AWS Amplify "Amplify Your Ideas" hackathon**
(category: **Learning & Creativity**).

## Live app

> TODO: paste the AWS Amplify live URL here after deployment.

## Demo video

> TODO: paste the demo video link here (under 3 minutes).

## Article

> TODO: paste the AWS Builder Center article link here.

## Features

- **Daily streak trackers** — create goals (e.g. "GeeksforGeeks POTD", target 21 days)
  and check in once per day. Streaks are calculated honestly: miss a day and the
  current streak restarts.
- **Progress at a glance** — progress bar toward your target, total check-ins,
  a last-7-days strip, and summary stats (active trackers, total check-ins,
  best streak, upcoming deadlines).
- **Hackathon deadline countdowns** — add events with dates and links; urgent
  deadlines (≤ 3 days) are highlighted.
- **Zero sign-up, private by design** — all data is stored in the browser's
  `localStorage`. Nothing leaves the device.
- **Responsive & accessible** — works on phone and desktop, keyboard-focusable
  controls, ARIA labels and live regions.
- **Demo data** — seeded relative to today so first-time visitors immediately
  see how it works; one click resets it.

## Tech stack

- Plain **HTML / CSS / JavaScript** — no framework, no build step.
- Hosted on **AWS Amplify Hosting** (static front end, free tier).
- Built with the AWS Agent Toolkit / Amplify skill workflow.

## Run locally

```bash
# any static server works, e.g.
python3 -m http.server 8000
# then open http://localhost:8000
```

Or simply open `index.html` in a browser.

## Deploy on AWS Amplify

1. Push this repository to GitHub (public).
2. In the AWS Amplify console, choose **Create new app → Host web app** and
   connect this repository/branch.
3. Amplify auto-detects a static site; `amplify.yml` in this repo publishes the
   root files with no build command.
4. Deploy, then paste the live URL at the top of this README and in the
   Builder Center article.

## Project structure

```
index.html    # page markup
styles.css    # styling (dark theme, responsive)
app.js        # streak logic, deadlines, localStorage persistence
amplify.yml   # AWS Amplify Hosting build spec (static publish)
LICENSE       # MIT License
```

## Roadmap

- Optional accounts + cloud sync (Amplify Auth / Data) so streaks follow you
  across devices.
- Push/email reminders before deadlines.
- Shareable streak cards for LinkedIn.

## License

[MIT](LICENSE) — an OSI-approved open-source license.
