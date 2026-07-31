# Rangpur Connect

Build the frontend for an alumni association website for Rangpur Zilla School (a school in

Rangpur, Bangladesh), called "Rangpur Zilla School Alumni Association." This is a real

community platform for former students to register as paid members, vote in committee

elections, track public financial transparency, and stay connected through a community

feed, events, and a media gallery.

TECH STACK:

- Next.js (App Router) with TypeScript

- Tailwind CSS for styling

- Framer Motion for micro-interactions and page transitions

- GSAP for scroll-triggered animations (timeline reveals, count-up counters)

- Three.js for a restrained 3D hero element (a rotating trophy/crest motif or subtle

  particle effect — atmosphere, not a game, keep it performant)

- This frontend will call a separate Node.js/Express/TypeScript REST API (backend built

  separately) — build the frontend to consume a REST API via a typed API client layer

  (e.g. a lib/api.ts with typed fetch wrappers), not Supabase and not Next.js API routes

  as the source of truth for data. Assume the API base URL comes from an environment

  variable.

- Auth: the API issues a JWT; store the access token in memory/context and handle refresh

  via an httpOnly cookie the browser sends automatically — build the auth context/hooks

  assuming this flow

- Zod for validating all form inputs client-side before submission

DESIGN DIRECTION:

- Palette: deep navy blue as the primary color, gold/amber as the accent — institutional

  and a little ceremonial, fitting a school alumni body, not a generic SaaS look

- Strong serif or slab headline font for gravitas, clean sans body font

- Election and financial-transparency pages should feel calm, official, and highly

  legible — minimal motion there. Save more expressive animation for the community feed,

  gallery, and events pages

PUBLIC PAGES:

1. Home — hero with the Three.js motif, mission statement, live animated fund

   transparency counter (GSAP count-up), member count, upcoming election/event

   highlights, latest news

2. About — school and alumni association history (GSAP scroll timeline), governance

   model explanation (how membership, nomination, and voting work)

3. Alumni Directory — searchable/filterable list (by batch year, profession, location),

   grouped batch pages, individual alumni profile cards (only for members who opted into

   directory visibility)

4. Committee — current executive committee grid (photo, name, position, batch, term

   dates) with a staggered reveal animation, plus an archive of past committees

5. Elections — current election status, list of candidates per position with manifesto

   and photo, nomination fee shown per position, countdown to voting window, results

   page (once published, calm/official styling)

6. Financial Transparency — public running ledger: total income by source (membership

   fees, nomination fees, donations), itemized expenses with receipt links, downloadable

   report, animated fund counter

7. Events — calendar/list view, event detail with RSVP button (paid or free), past event

   recap

8. Discussion/Community Feed — post composer (with an anonymous-post toggle), comments,

   reactions, category filters

9. Media Gallery — photo/video albums in a masonry or grid layout with lightbox

10. Files/Resources — downloadable notices, forms, old syllabi list

11. News — announcement list and detail pages

12. Donation Campaigns — campaign cards with progress bars, individual campaign donate

    flow

13. Job Board/Mentorship — alumni-posted job listings and mentorship offers

MEMBER-ONLY AREA (behind auth):

- Registration flow: personal info + batch/SSC year + document upload for alumni

  verification (pending admin approval) + membership fee payment step (redirect to

  payment gateway, handle success/fail/cancel return states) + unique member ID and

  digital membership card display once approved and paid

- Voting interface: one vote per position per election, clear confirmation step, prevent

  re-voting in the UI (though the real enforcement is server-side)

- Candidacy filing: choose a position, see its nomination fee, submit manifesto + photo,

  pay nomination fee, see application status

- Profile management, membership renewal flow, own payment/transaction history

- Event RSVP, feed posting

ADMIN PANEL (separate protected section, role-gated in the UI — real enforcement happens

on the API side):

- Member verification queue (view uploaded documents, approve/reject)

- Election management (create election, define positions and nomination fees, approve/

  reject candidacies, view live turnout, publish results)

- Financial ledger view with manual expense entry + receipt upload

- Content management for news, events, gallery albums, resources

- Committee assignment after an election closes

- Community moderation (hide/remove posts and comments)

- Role-based navigation: super_admin, committee_admin, moderator see different sections

Build the typed API client layer, auth context, and shared TypeScript types/interfaces

first, then the public pages, then the member-only area, then the admin panel. Use Zod

schemas for every form. Make it mobile-first responsive — most members will use this on

phones.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3113b283-93e5-4349-9200-960b5b90f743).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
