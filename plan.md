# Bunkonomics implementation plan

## Product scope
Bunkonomics is a private-first student attendance companion. Today gives a quick attendance pulse, Semester Setup captures academic context and timetable details, and Class Check explains the attendance impact of missing one session. Dry, mean-friend commentary supports factual attendance advice without making roasting the product's headline.

## Current implementation
The frontend is React + TypeScript with three views: **Today**, **Semester setup**, and **Solo bunk**. The student can enter program, semester, academic year, section, total credits, target rule, subject credits, theory/lab type, days, start/end time, attended count, and held count. Data is stored in localStorage for immediate private use and can be synced through a public anonymous profile record in the managed database.

The attendance engine preserves exact safe-miss and recovery-class math. Class Check evaluates one subject, projects the percentage after one absence, and pairs the result with practical advice and mean-friend commentary. Timetable imports extract weekly meeting counts separately from classes already held, so importing a schedule never invents attendance history. There is no group poll, mass-bunk room, or public meme wall in the user-facing product.

## Design direction
The selected movement is a playful student scrapbook mixed with a polished campus utility app. The visual language uses paper-white cards, lilac and butter-yellow surfaces, ink-black outlines, sticker shadows, small hand-labelled metadata, and a bright pink accent. The top-level mood is warm, mischievous, and useful. Commentary appears as margin notes, stamps, and small text rather than as a large hero promise.

Typography uses a bold condensed display face for student-facing headlines, a system sans for readable advice, and a monospaced face for labels, times, credits, and percentage metadata. The signature interaction is a card that feels like a timetable sheet: tap a subject, inspect the math, then record attended or missed data.

## Backend
`student_profiles` stores the anonymous browser key, program, semester, academic year, section, total credits, target rule, and serialized subject/timetable data. The profile router supports load and save. Older room/community tables remain in the database for backwards-compatible migrations but are no longer exposed in the product navigation.

## Delivery
Use the managed dev command on port 3000, run TypeScript and production build checks, apply the additive profile migration, and save the completed version to the canonical main branch. Publishing remains off unless explicitly enabled by the user.
