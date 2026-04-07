# Vehicle & Person Registry

A full-stack vehicle and person registry system built with vanilla JavaScript, HTML/CSS, and a PostgreSQL backend via Supabase. Developed as coursework for COMP1004: Databases and Interfaces at the University of Nottingham.

## Tech Stack

- **Frontend:** Vanilla JavaScript, HTML5, CSS3 (CSS Grid + Flexbox)
- **Backend:** Supabase (PostgreSQL)
- **Testing:** Playwright (end-to-end)
- **Accessibility:** Lighthouse score 100 on desktop and mobile

## Features

- **Person search** — partial-name search across the people table
- **Vehicle lookup** — search by licence plate or registration number
- **Vehicle insertion** — add a new vehicle with either an existing owner or a new person created inline
- **NULL-safe owner relationships** — vehicles can exist without an owner
- Full input validation and error handling on all forms

## Database Schema

Two normalised tables with a nullable foreign key:

```
people (id, name, ...)
vehicles (id, reg, licence, owner_id → people.id nullable, ...)
```

The schema enforces referential integrity while allowing vehicles with no registered owner.

## Testing

A 23-case Playwright end-to-end test suite covers:

- All search flows (partial name, licence, registration)
- Vehicle insertion with new owner
- Vehicle insertion with existing owner
- Edge cases: empty input, no results, duplicate entries, invalid data

Run tests:

```bash
npx playwright test
```

## Responsive Layout

CSS Grid layout with Flexbox navigation. Breakpoint below 500px collapses to a single-column mobile layout.

## Project Structure

```
├── index.html        # Person search
├── vehicle.html      # Vehicle lookup
├── add.html          # Add vehicle form
├── script.js         # All frontend logic
├── style.css         # CSS Grid layout + responsive styles
├── readme.md         # Original coursework notes
└── tests/
    ├── coursework-sample.spec.js
    └── coursework-additional.spec.js
```

## What I Learned

- Designing a normalised relational schema with optional foreign keys
- Building a complete CRUD interface in vanilla JS (no frameworks)
- Writing comprehensive Playwright tests covering all user flows and edge cases
- Achieving a Lighthouse accessibility score of 100 through semantic HTML and ARIA attributes
- Responsive design using CSS Grid with Flexbox fallback

## University Context

COMP1004: Databases and Interfaces — University of Nottingham, Spring 2026  
Individual coursework
