# WayWeGo project overview

WayWeGo is a sustainable carpooling product concept for university students commuting across the UAE. The repository contains an interactive, local-first prototype; the historical research, pitch, poster, and timeline materials provide additional product and design context.

This document is a source inventory, not a Behance case study. It separates:

1. **Code-verified implementation** in the current repository.
2. **Document-stated research, design, and business claims** in the supplied project artifacts.
3. **Unverified, conflicting, or unavailable information** that should be resolved before publication.

## Current implementation — code-verified

### Delivery and state

- React 18, TypeScript, Vite, Tailwind CSS, and Zustand.
- Hash-based routing and browser `localStorage` persistence.
- Installable PWA with a manifest, offline app shell, and installation guidance.
- Live prototype: <https://https-hd.github.io/WayWeGo-ai/>.
- Demo account: `jen@waywego.demo` / `demo1234`; Jen is loaded by default.
- This is an installable web app, not a native App Store or Google Play application.

### Implemented flows

- **Locations and discovery:** 15 pickup/destination places across all seven UAE emirates. Ride search supports route, date, time, seats, and no-smoking filters, with deterministic preference/price/rating ranking.
- **Accounts and profiles:** guided rider, driver, or combined-role registration; local login; editable profiles, car details, and separate rider/driver preferences.
- **Driver documents:** camera/file upload and local preview with a 5 MB limit, editable car details including Emirate, and manual or demo-scan fallback. There is no real OCR, government-document verification, or server upload.
- **Rider journeys:** ride matches and details, explicit request confirmation, Request Sent tracking, feedback, and cancellation.
- **Driver journeys:** ride posting and management, request acceptance/decline, seat accounting, ride cancellation, and trip completion.
- **Trip rules:** starting requires an accepted rider; completion requires every accepted rider to be boarded. Acceptance checks seats and wallet funds, debits the demo wallet, and applies any selected eco credits. Cancellation refunds/restores the applicable seats, payments, and credits.
- **Boarding and communication:** rider QR display, driver camera/manual QR verification, a demo QR helper, local ride chat with validation, profiles, and post-ride ratings.
- **Wallet:** demo top-ups, with each top-up limited to AED 5,000; saved Visa/Mastercard/Apple Pay/Google Pay labels; default-card selection; charges, refunds, and activity. No real payment provider is contacted.
- **Sustainability:** completed-carpool history and estimated impact. CO₂ is estimated as Haversine route distance × `0.12` kg/km, rounded to two decimals. Each rider and driver participant earns one eco credit per estimated kg saved when a ride is completed. One credit offsets AED 1 of a future ride payment; credits are separate from the payment wallet and are restored when an accepted ride is cancelled.
- **Eco ranks:** XP is `CO₂ × 10 + total trips × 20`; thresholds are `0 / 100 / 250 / 500 / 1000`.
- **Maps and installation:** Google Maps driving directions when available, with Leaflet/OpenStreetMap and offline vector fallbacks; app manifest, offline shell, and hamburger-menu install action.
- **Prototype utilities:** validation, empty states, toast feedback, demo reset, and local persistence.

### Current limitations

The prototype has no production backend, secure authentication, real payment provider, driver payout, real-time messaging service, AI matching, OCR, government-document verification, or native store app. Passwords, payments, ride chat, uploaded document previews, and sustainability rewards are demo-only. Map directions and QR camera scanning may require network or browser permissions; manual and offline fallbacks are provided where implemented.

## Historical research and UX design — document-stated

### Phase 3 report

Source: the supplied 43-page `WayWeGo-Phase3Report Final.pdf` and its compressed copy. Their extracted text is identical, so they are treated as one report source rather than two independent validations.

- **Scope:** Dubai/Sharjah congestion and the need for affordable, comfortable, sustainable student carpooling.
- **Persona:** Ethan Kapoor, an eco-conscious and budget-conscious university student concerned about pickup/drop-off flexibility, scheduling, comfort, cost, safety, and environmental impact.
- **Design process:** agile progression from low-fidelity sketches to high-fidelity prototypes.
- **Evaluation:** triangulation of student usability testing and expert cognitive walkthroughs.
- **Research design:** the report describes a five-member team where each member conducted two sessions; eight hypotheses in Appendix B3; five scenarios—two rider, two driver, and one wallet scenario; and four expert tasks covering rider booking, driver posting/acceptance, starting a ride, and wallet top-up.
- **Metrics:** qualitative audio feedback, screen interaction, reported issues, and task achievement; quantitative clicks and task time.
- **SUS survey:** 10 items using a five-point Likert scale. Appendix B5 shows response totals of 10 for each item.
- **Derived SUS calculation:** standard SUS scoring applied to the readable aggregate counts gives **76.0/100**. This is a derived estimate, not a score stated by the report; validate it against raw response-level forms before publication.
- **Reported findings:** the narrative says participants found the prototype easy to use, with majority interest in frequent/confident use and 60% seeing no need for onboarding. These are report claims, not independent validation.

The report records 12 numbered design revisions:

1. Clearer preference-save wording.
2. Adding the car's Emirate.
3. Changing registration's final login step to “OK” and going directly home.
4. Replacing Home Ride/Drive toggles with separate widgets.
5. Moving the wallet into the hamburger menu.
6. Removing the preference edit button in favor of direct toggles.
7. Adding default-card behavior, Apple Pay/Google Pay options, and last-four-digit display.
8. Making Matches more visual and informative.
9. Changing the request flow to a clear “Request Sent” state and supporting bulk requests.
10. Making View Requests more visual.
11. Revising accept/decline presentation and interaction states.
12. Replacing OTP verification with rider QR display and driver scanning.

The report also states that not every recommended change was implemented during the coursework phase. Its reflection is historical and should not be used as the current implementation inventory.

### DFF UEP pitch deck

Source: the supplied 25-slide `PitchDeck - DFF UEP - WayWeGo.pdf`.

- **Initial market:** university students traveling between different parts of the UAE.
- **Future market:** expansion to the entire UAE population after a successful student trial.
- **Solution thesis:** shared rides to reduce vehicles, traffic, and carbon emissions.
- **Five stated USPs:**
  1. Cost-effective pricing based on petrol prices and distance traveled.
  2. Driver incentives/rewards for carpooling and vehicle maintenance.
  3. Route-based matching followed by user-preference options.
  4. Diverse preferences, including choices such as luxury cars and music.
  5. Rewards for riders' sustainable actions.
- **Additional feature vision:** carpool coordination, route optimization, financial incentives, user preferences, sustainability/eco-friendly rewards, and convenient payments.
- **Proposed business model:** free downloads from Google Play and the App Store, premium subscriptions, and a minimal percentage of the journey charged to carpooling users rather than drivers.
- **Other content:** comparisons with Carma, Carpool Arabia, and Uber; societal trends; and PESTEL barriers.
- **Prototype link:** the deck contains Figma “Mid-Fidelity-V1” links on slide 8. Their current accessibility or relationship to this repository was not verified.

### Posters and timelines

- **Tabtakir 2025 poster:** describes WayWeGo as beginning as a UX/UI classroom project motivated by petrol costs and long bus rides, followed by mentorship through the Middlesex Innovation Hub and participation in DFF UEP, GITEX, and the RTA Think Tank. It lists students initially and working professionals as future plans, plus Booking Rides, Preferences, Wallet, W Rewards, Sustainability, and Chats.
- **Innovation Fair poster:** lists the same broad feature areas and describes monthly CO₂ graphs, ride history, and **100 points = AED 1**. Its research section labels a “Survey” with **50 interviews** collected from university students holding a valid driver's licence, and an “Interview” section with **10 interviews** involving university students holding a valid UAE driver's licence.
- **Evolution timeline:** records TieU (Oct 2023–Mar 2024), RTA Think Tank (Feb–Mar 2024), Expert Evaluation (Apr 2024), DFF UEP (Mar 2024–waiting), an Apr–May four-day research conference milestone, and UOWD Innovation Fair (May 2024–ongoing).
- **UX/UI timeline:** credits Engie Bashir and Arundhati Basu and covers fishbone analysis, heuristics, SurveyMonkey/Excel analysis, interview transcription and behavioural mapping, Cooper personas, journey mapping, feature generation, information architecture, iterative fidelity, usability testing, cognitive walkthroughs, and expert evaluation.

## Unverified, conflicting, or unavailable — resolve before publication

### Statistics and endorsements

- Both posters state “71% drivers face daily traffic congestion in UAE” with a Health and Environment Conference 2017 p.100 citation. This was not independently verified.
- The pitch deck claims over **295K UAE higher-education students in 2021** without supplying a source.
- The deck's RTA endorsement and legal-progress statements are deck assertions, not verified government endorsement or confirmation of legal compliance.

### Research sample and recruitment

- The Innovation Fair poster's “50 interviews”/“10 interviews” wording and driver's-licence requirements need clarification.
- Phase 3 describes a five-member team conducting two sessions each; its participant materials describe 16 invited students split by licence status, while its invitation says licence status does not matter. The invitation and participant sheet also contain different session-duration wording (15–20 versus 20–25 minutes). Appendix B5 contains SUS totals of 10.
- Confirm the actual participant sample, eligibility criteria, session duration, and whether the SUS totals represent unique respondents before using these figures in a case study.

### Team credits

- Pitch deck slide 3 lists Aqeel Aman Ali, Aishwarya Sharma, Hooda Vora, and Sindhu Gunda as Year-3 BSc IT students.
- Phase 3 describes a five-member team and uses Hooda AbdulShakoor, also naming Hayden Fernandes in its materials.
- Tabtakir 2025 lists four alumni plus supervisors Arundhati Basu and Dr. Engie Bashir.
- Confirm whether these represent different phases, name variants, or errors; do not merge the credits automatically.

### Product-model and implementation differences

- The Innovation Fair poster's **100 points = AED 1** does not directly match the current implementation's **1 eco credit = AED 1** model or its distance-based CO₂ estimate.
- App-store downloads, subscriptions, and journey service charges are proposed concepts, not implemented features of the current PWA.
- Screen values such as 75 kg CO₂ are prototype/mockup values, not measured emissions savings.
- The current Home page retains a wallet shortcut, and booking uses a review modal; not every historical PDF revision is present in the current code.
- Report-only or unimplemented ideas include friend transfers, dedicated live traffic, notifications, bank transfer, Tamm integration, live-location verification, separate rider/driver interfaces, and real payment/OCR integrations.

### Source and privacy notes

- Behance was used only as a reference. Fetches provided metadata/image links but no readable case-study narrative; no Behance wording, images, or case-study content was copied.
- No separate Google Doc/original-brief URL or ID was supplied. The Phase 3 PDF is available evidence but is not confirmed to be the complete original brief.
- Not every additional `image-*` attachment was substantively reviewed.
- The Phase 3 appendices contain signed consent forms with identifiable participant names, signatures, and contact details. Do not publish those pages unredacted; use anonymized excerpts and confirm permission.
- The report describes consent and ethics procedures, but formal ethics approval has not been independently verified from the supplied materials.

## Future Behance handling

Use this sequence for a future case study: **problem → research and persona → UX process → iterative design revisions → evaluation results → current interactive demo → limitations → future product vision**.

Label historical prototype research, current demo functionality, and future business vision separately. Before publishing, resolve the team credits, research sample and eligibility details, statistics, rewards model, and RTA wording, and redact or anonymize all research appendices.
