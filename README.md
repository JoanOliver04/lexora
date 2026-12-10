<p align="center">
  <img src="public/icons/lexora-v2/brand-128.png" width="88" height="88" alt="Lexora" />
</p>

<h1 align="center">Lexora</h1>

<p align="center">
  <strong>Turn your English notes into flashcards and review them with spaced repetition.</strong><br />
  A bilingual web app for building your own decks, practising active recall and tracking what you remember.
</p>

<p align="center">
  <strong><a href="https://lexora-one-alpha.vercel.app/en/demo">Try the demo</a></strong> ·
  <a href="https://lexora-one-alpha.vercel.app/en">Open Lexora</a> ·
  <a href="https://lexora-one-alpha.vercel.app/es">Spanish version</a>
</p>

[About](#about-lexora) · [Screenshots](#screenshots) · [Features](#features) · [Architecture](#architecture) · [Local development](#local-development)

## About Lexora

I built Lexora to study English with the vocabulary, grammar and phrases from my own lessons. I wanted to turn those notes into decks I could organise by topic and review throughout the week. Lexora supports both scheduled reviews with **FSRS** (Free Spaced Repetition Scheduler) and free practice in a deck of your choice.

The app works on desktop and mobile, with an English and Spanish interface. New accounts use Google sign-in. Existing accounts with a password can still sign in with it.

## Try the Brighton demo

Practise B1 English on a train journey from London Victoria to Brighton. The demo runs without an account.

1. Recall the meaning of a travel expression and rate how well you remembered it.
2. Complete a sentence with the correct verb form.
3. Listen to a station announcement and choose the platform. A transcript is available.

The results show a score out of three and the estimated next review for the vocabulary card. Progress stays in your browser tab, and you can restart the demo at any time.

[Try the English demo](https://lexora-one-alpha.vercel.app/en/demo) · [Try the Spanish demo](https://lexora-one-alpha.vercel.app/es/demo)

<a name="capturas-de-lexora"></a>

## Screenshots

The gallery contains 18 light-mode captures from the live app and demo. Some show the Spanish interface. Click any image to open it at full size.

<p align="center">
  <a href="docs/images/readme/01-landing-desktop-light-en.webp"><img src="docs/images/readme/01-landing-desktop-light-en.webp" alt="Public Lexora homepage with the Brighton demo" width="100%" /></a>
</p>

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Today</strong><br />
      <a href="docs/images/readme/01-today-desktop-es.webp"><img src="docs/images/readme/01-today-desktop-es.webp" alt="Today dashboard with four cards due and shortcuts to study, organise decks and import material" width="100%" /></a>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Set up a Verbs review</strong><br />
      <a href="docs/images/readme/15-verbs-session-setup-desktop-light-es.webp"><img src="docs/images/readme/15-verbs-session-setup-desktop-light-es.webp" alt="Review setup with only the Verbs deck selected" width="100%" /></a>
    </td>
  </tr>
</table>

<details>
<summary>Verbs review and statistics</summary>

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Verbs review card</strong><br />
      <a href="docs/images/readme/16-verbs-review-card-desktop-light-es.webp"><img src="docs/images/readme/16-verbs-review-card-desktop-light-es.webp" alt="Active recall prompt before Lexora reveals the English verb" width="100%" /></a>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Answer and review intervals</strong><br />
      <a href="docs/images/readme/17-verbs-review-answer-desktop-light-es.webp"><img src="docs/images/readme/17-verbs-review-answer-desktop-light-es.webp" alt="Revealed answer with pronunciation and the four FSRS ratings and estimated intervals" width="100%" /></a>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Verbs statistics</strong><br />
      <a href="docs/images/readme/18-verbs-statistics-desktop-light-es.webp"><img src="docs/images/readme/18-verbs-statistics-desktop-light-es.webp" alt="Verbs deck statistics for the last 30 days, including reviews, observed recall and rating distribution" width="100%" /></a>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Mobile review</strong><br />
      <a href="docs/images/readme/02-study-guide-mobile-light-es.webp"><img src="docs/images/readme/02-study-guide-mobile-light-es.webp" alt="A revealed vocabulary card and the four review ratings in the mobile study guide" width="220" /></a>
    </td>
  </tr>
</table>

</details>

<details>
<summary>Brighton demo</summary>

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Demo · vocabulary</strong><br />
      <a href="docs/images/readme/04-demo-vocabulary-desktop-light-en.webp"><img src="docs/images/readme/04-demo-vocabulary-desktop-light-en.webp" alt="Brighton demo with a revealed vocabulary card and the four review ratings" width="100%" /></a>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Demo · grammar</strong><br />
      <a href="docs/images/readme/05-demo-grammar-desktop-light-en.webp"><img src="docs/images/readme/05-demo-grammar-desktop-light-en.webp" alt="Sentence completion in the Brighton demo with feedback on the answer" width="100%" /></a>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Demo · listening</strong><br />
      <a href="docs/images/readme/06-demo-listening-desktop-light-en.webp"><img src="docs/images/readme/06-demo-listening-desktop-light-en.webp" alt="Station announcement with audio, transcript and platform choices" width="100%" /></a>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Demo · results</strong><br />
      <a href="docs/images/readme/07-demo-results-3-of-3-desktop-light-en.webp"><img src="docs/images/readme/07-demo-results-3-of-3-desktop-light-en.webp" alt="Brighton demo results showing the answers and when FSRS schedules the next review" width="100%" /></a>
    </td>
  </tr>
</table>

</details>

<details>
<summary>Deck library and study guide</summary>

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Decks</strong><br />
      <a href="docs/images/readme/03-decks-desktop-light-en.webp"><img src="docs/images/readme/03-decks-desktop-light-en.webp" alt="Deck library with travel, grammar and listening decks and the form for creating a deck" width="100%" /></a>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Concepts</strong><br />
      <a href="docs/images/readme/09-concepts-desktop-light-en.webp"><img src="docs/images/readme/09-concepts-desktop-light-en.webp" alt="Concept library with B1 vocabulary and grammar examples and the form for adding a concept" width="100%" /></a>
    </td>
  </tr>
</table>

<p align="center">
  <strong>Study guide</strong><br />
  <a href="docs/images/readme/10-help-desktop-light-en.webp"><img src="docs/images/readme/10-help-desktop-light-en.webp" alt="In-app guide to creating a card, reviewing it and checking progress" width="72%" /></a>
</p>

</details>

<details>
<summary>Mobile and sign-in screens</summary>

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Today on mobile</strong><br />
      <a href="docs/images/readme/11-today-mobile-light-es.webp"><img src="docs/images/readme/11-today-mobile-light-es.webp" alt="Mobile dashboard in light mode with quick access to study and import" width="220" /></a>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Demo on mobile</strong><br />
      <a href="docs/images/readme/12-demo-vocabulary-mobile-light-en.webp"><img src="docs/images/readme/12-demo-vocabulary-mobile-light-en.webp" alt="Brighton vocabulary card and review ratings in the mobile demo" width="220" /></a>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Welcome on mobile</strong><br />
      <a href="docs/images/readme/13-landing-mobile-light-es.webp"><img src="docs/images/readme/13-landing-mobile-light-es.webp" alt="Public Lexora homepage on mobile in Spanish" width="220" /></a>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Sign in</strong><br />
      <a href="docs/images/readme/14-login-desktop-light-es.webp"><img src="docs/images/readme/14-login-desktop-light-es.webp" alt="Lexora sign-in page with Google sign-in in light mode" width="100%" /></a>
    </td>
  </tr>
</table>

</details>

## Features

| Feature | What you can do |
| --- | --- |
| **Courses and decks** | Organise vocabulary, grammar and phrases by course, deck, tag and CEFR level. Create recognition, recall and fill-in-the-blank cards from the same concept. |
| **Scheduled reviews** | Start with the cards due today, reveal each answer and choose **Again**, **Hard**, **Good** or **Easy**. FSRS uses that rating to schedule the next review. Sessions can be paused and resumed. |
| **Free practice** | Choose a deck, write an answer before revealing the card and flag cards to revisit at the end of the session. Free practice leaves your review schedule intact. |
| **Bulk imports** | Import TXT or CSV files, or paste a list. Preview the column mapping, validate rows and detect duplicates before creating or updating a deck. |
| **B1 skills decks** | Practise reading, listening, writing, speaking and pronunciation with cards that can share passages and recordings. A listening mock test offers two plays per audio block. |
| **Progress and portability** | Filter history and statistics by deck or period. See review activity, observed recall, difficult cards and upcoming reviews. Export data or restore a complete backup with audio samples. |

Lexora is installable as a progressive web app. Study and synchronisation require a connection. [Installation guide](docs/PWA.md) · [Export and restore](docs/DATA_EXPORT.md)

### Import a deck

In **Import**, pick a vocabulary, grammar or phrase template. Upload or paste UTF-8 content, review the mapped columns and choose a destination deck. **Append** skips duplicate fronts. **Replace** asks for confirmation and preserves the review history of the previous cards.

This CSV adds an English travel term with its definition and a tag.

```csv
#separator:comma
Return ticket,A ticket for a trip there and back,travel
```

[TXT and CSV formats](docs/IMPORT_FORMAT.md) · [B1 skills deck format](docs/IMPORT_FORMAT.md#mazos-de-destrezas-b1)

## Architecture

Lexora is a modular monolith built with Next.js App Router. The presentation layer calls application use cases, and the domain holds learning rules and data structures. Infrastructure adapters implement database access and spaced repetition. ESLint checks the dependency boundaries.

```mermaid
flowchart LR
    UI["Study screen"] --> Review["Record review use case"]
    Review --> Scheduler["FSRS scheduler adapter"]
    Review --> DB["PostgreSQL review transaction"]
```

- **Card-level learning state.** Recognising a word and recalling it in English are separate skills. Each card tracks its own progress and next review date.
- **Reliable review writes.** The server uses its clock to schedule reviews and checks the course's daily limits. PostgreSQL commits the rating and learning state in one transaction. Retrying a confirmed write returns the same result.
- **Private workspaces.** Supabase Auth manages sessions, and PostgreSQL row-level security scopes records to their owners. The service worker caches public assets only.

[Architecture and modules](docs/ARCHITECTURE.md) · [FSRS integration](docs/FSRS.md) · [Data model](docs/DATA_MODEL.md) · [Security](docs/SECURITY.md)

### Technology stack

| Area | Technology |
| --- | --- |
| Web application | Next.js 16 App Router, React 19, TypeScript |
| Interface | Tailwind CSS 4, next-intl, installable PWA |
| Persistence and authentication | Supabase Auth, Google OAuth, PostgreSQL, row-level security |
| Review scheduling and imports | ts-fsrs, Papa Parse, Zod |
| Testing and delivery | Vitest, pgTAP, Playwright, GitHub Actions, Vercel |

## Local development

Use Node.js 24 (see [`.nvmrc`](.nvmrc)), the pnpm version pinned in [`package.json`](package.json) and a running Docker engine.

```bash
git clone https://github.com/JoanOliver04/lexora.git
cd lexora
pnpm install --frozen-lockfile
pnpm db:start
```

Copy `.env.example` to `.env.local` with `cp .env.example .env.local` in Bash or `Copy-Item .env.example .env.local` in PowerShell. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the URL and publishable key printed by local Supabase.

```bash
pnpm dev
```

Open [Lexora locally](http://localhost:3000/en) or [run the local demo](http://localhost:3000/en/demo). For account setup and local test environments, see the [workflow guide](docs/WORKFLOW.md). Apply pending migrations to an existing local database with `pnpm exec supabase migration up --local`.

## Quality checks

| Command | What it checks |
| --- | --- |
| `pnpm check` | Formatting, linting, types, contrast, application tests, backup tools and a production build |
| `pnpm db:test` | Database invariants and account isolation with pgTAP |
| `pnpm e2e` | Desktop and emulated mobile Chromium flows against a production build and local Supabase |
| `pnpm e2e:compat` | Critical flows in Firefox and WebKit |
| `pnpm ops:recovery:verify` | Recovery with authentication and access policies on disposable local databases |

Install the test browsers with `pnpm exec playwright install chromium firefox webkit`. Browser tests use port `3100` for Lexora and `54321` for Supabase. GitHub Actions runs the checks, and Vercel deploys from `main`. [CI runs](https://github.com/JoanOliver04/lexora/actions/workflows/ci.yml) · [Environments and deployment](docs/DEPLOYMENT_SECURITY.md)

## Documentation

| Topic | References |
| --- | --- |
| Project status | [Current status](docs/STATUS.md) · [Release acceptance evidence](docs/evidence/LEX-1.0-personal-acceptance.md) |
| Study data | [Statistics](docs/STATISTICS.md) · [Glossary](docs/GLOSSARY.md) |
| Authentication and safeguards | [Google sign-in](docs/GOOGLE_SIGN_IN.md) · [Abuse prevention](docs/ANTI_ABUSE.md) |
| Data maintenance | [Data lifecycle](docs/DATA_LIFECYCLE.md) · [Backup recovery](docs/BACKUP_RECOVERY.md) |
| Engineering decisions | [Architecture decision records](docs/adrs/) · [Open questions](docs/OPEN_QUESTIONS.md) · [Test evidence](docs/evidence/) · [Repository guidelines](CLAUDE.md) |

## Author and licence

Built by **Joan Oliver** for **JVOR Studios**. [GitHub](https://github.com/JoanOliver04) · [Portfolio](https://joan-portfolio-alpha.vercel.app/en#lexora)

A licence has yet to be selected. [Content policy](docs/CONTENT_POLICY.md)

© 2026 JVOR Studios. All rights reserved.
