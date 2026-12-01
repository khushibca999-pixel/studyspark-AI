# StudySpark AI Roadmap

Status distinguishes implementation from runtime verification. No milestone is considered browser-verified solely because source code exists.

## Milestone 1 — Shared Workspace, Subjects, Topics

| Area | Status | Notes |
|---|---|---|
| Shared authenticated shell | Implemented; automated source checks pass; browser verification pending | Route group preserves public URLs. Workspace layout checks Supabase claims. |
| Shared desktop/mobile navigation | Implemented; browser verification pending | Only implemented destinations are shown. Nested subject routes activate Subjects. |
| Subjects | Implemented; browser/database verification pending | Existing CRUD and Zod rules retained; newest-first list, search, design tokens, confirmation before deletion. Legacy color values remain supported. |
| Topics | Implemented; browser/database verification pending | Existing CRUD and ownership filters retained; compact topic links and deletion confirmation added. |
| Topic workspace | Implemented; Supabase data verification pending | Nested route reads existing topic, material, and note records with user ownership filters. No new schema or progress data. |

Automated checks: ESLint passed; TypeScript passed using a temporary config that excluded stale `.next/dev` route validators; `next typegen` passed. `next build` compiled but its TypeScript worker could not start (`spawn EPERM`). Browser and live Supabase verification remain outstanding.

## Remaining Roadmap

| Phase | Status |
|---|---|
| 0 — Project audit and planning | Audited |
| 1 — Design system and app layout | Partially complete; shared shell implemented, broader feature-page styling remains |
| 2 — Dashboard and navigation | Partially complete; shell/navigation and query-error state implemented; browser checks remain |
| 3 — Subjects | Implemented in code; runtime verification pending |
| 4 — Topics and topic workspace | Foundation implemented; runtime verification pending |
| 5 — Materials | Existing implementation; testing and broader visual alignment pending |
| 6 — AI Explanation | Existing implementation; testing pending |
| 7 — Notes | Existing implementation; testing pending |
| 8 — Quiz system | Not implemented |
| 9 — Revision | Not implemented |
| 10 — Planner | Not implemented |
| 11 — Progress | Not implemented |
| 12 — Final dashboard integration | Partial; future feature data is not available |
| 13 — Testing, cleanup and deployment | In progress; milestone checks attempted, manual verification outstanding |

## Deferred

Quizzes, revision, planner, progress tracking, study sessions, and schema/policy changes are outside Milestone 1 and remain unimplemented here.

## Visual Refresh — Balanced Crimson

Shared design tokens and presentation were refreshed across existing dashboard, learning, materials, notes, AI explanation, and authentication screens. This is a visual update only; feature behavior remains subject to normal browser verification. ESLint, TypeScript, and `git diff --check` passed. `next build` compiled but could not start its TypeScript worker in this Windows environment (`spawn EPERM`). The AI Explanation screen currently accepts pasted text; a PDF upload control is not present in the existing implementation and was not added as part of this UI-only refresh.
