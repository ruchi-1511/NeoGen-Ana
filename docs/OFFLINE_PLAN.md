# Offline mode — plan (not built yet)

Status: **built 2026-11-25 (all rollout steps in one go), tested in Jest only; needs one full Android rebuild, then a phone test in airplane mode.** Written 2026-11-20; see `CLAUDE.md` (Offline mode) for how it works.
Nothing about offline existed before this file (checked `docs/`, `CLAUDE.md`, `design-reference/`, `src/Reference/api`, `src/` and `package.json`: no mention, no network-status / database / encryption library).

## Decisions made (by the user)
| Question | Answer |
|---|---|
| Scope | **Full offline**, including new patients and new appointments |
| Typical outage | **Whole shifts with no network** |
| Same case changed on the server while the phone was offline | **Ask the doctor** (per stage: keep mine / use server's), never overwrite silently |

Decided 2026-11-25: build everything at once, no encryption for now, add native libraries (`@op-engineering/op-sqlite`, `@react-native-community/netinfo`).

Was open: (1) is it acceptable to store patient records on the phone, and must they be encrypted? (2) can step 1 and 2 of the rollout ship before offline new patients and appointments?

## What the server allows (read from `D:\suriya\patientMgtAPI-nestjs`, read-only)
- `patient.service.ts save()`: `const ID = data.ID || uuidv4()`, key `PAT-<ID>`. **The phone can create the ID itself**; the first save with a new ID creates the patient, later saves update it.
- Saving an existing patient merges the **top-level keys** (`{ ...rawData, ...data, updatedDate }`). Sending the same save twice is harmless, so a retry queue is safe.
- `appointment.service.ts` works the same way (`data.ID || uuidv4()`, status defaults to `Active`).
- There is **no version number or "changed since" check**. Conflicts must be detected on the phone by comparing the `updatedDate` it last saw.
- No delete endpoint, no To-Do tick / delete endpoint (unchanged from `CLAUDE.md`).

## What the app already has that helps
- Session kept in AsyncStorage (`AuthContext`), so a signed-in doctor can open the app offline.
- Drafts for a saved patient (`utils/drafts.js`, `useDraft`): unsaved entries on the phone until a save succeeds.
- One API layer (`src/api/client.js`, `endpoints.js`) and one case store (`CaseContext`): offline can be added **under** them so most screens barely change.
- `SaveRetryBar`, `DraftBar`, `InlineWarning`, toast: reuse for the new states.

## Plan

### 1. Local store (foundation)
- AsyncStorage is too small and slow for a whole shift. Use an on-phone database (SQLite, or MMKV for small values). This adds a native library: one full Android rebuild (ask before touching `android/`).
- Stores: patient list, every case's full record, appointments, To-Dos, credits, the hospital user list (Doctor field).
- Screens read the store first and refresh from the server when online.

### 2. Prepare before the shift
- On login and pull-to-refresh, download **every open case in full** (today a case loads only when opened).
- Show "Last updated 08:10" on the Dashboard.
- First login needs the network. After that the saved session opens the app offline. Decide the rule for an expired token offline (suggested: keep working, sign in again to sync; an HTTP 401 on sync asks for sign-in and keeps the queue).

### 3. Write queue (outbox)
- Every save becomes an ordered queue item: patient save, appointment save, cancel, close case. Each has a client-made UUID, timestamp and retry count.
- A new patient gets its UUID immediately and shows on the Dashboard as "Not synced".
- Sync runs when the network returns, when the app opens, and on "Sync now". Oldest first; stop on a real error.
- Retry only network / 5xx errors. A 4xx goes to a "needs attention" list (no endless loop).
- Existing drafts are folded into the queue as pending items.

### 4. Conflicts
- Store the `updatedDate` last seen for each case.
- Before sending a queued save, fetch the server copy and compare. Unchanged: send. Changed: per-stage screen with "Keep mine" / "Use server's". Nothing lost silently.
- Saves merge at the top level, so stages touching different keys rarely clash; real conflicts are the same stage edited in two places (another device or the old Angular app).

### 5. Risky spots to decide
- **Close case offline**: allowed, shown as "Closing when online"; sync refuses if the server copy changed.
- **Monitoring Graph**: saves a monitor's whole list at once, so two offline readings in two places clash. Needs a merge by timestamp.
- **To-Dos**: already local; stay local (no endpoint).
- **Credits**: server number; offline shows the last known value.
- **Signature, Preview, Print**: need no network (Print and Save as PDF were tested on the phone).

### 6. UI
- Slim banner: "Offline, 3 changes waiting". "Not synced" pill on rows and stages.
- Sync screen: waiting, failed, conflicts.
- Reuse toast, `SaveRetryBar`, `DraftBar`; follow the theming rules in `CLAUDE.md` (no hex, theme colours).

### 7. Rollout order (each step usable on its own)
1. Local store + cached reading of lists and every case.
2. Outbox for saves on **existing** cases, automatic sync.
3. Offline new patients and appointments (client-made UUIDs).
4. Conflict screen.
5. Offline close, Graph merge, polish.
6. Tests: Jest with a fake network; phone test in airplane mode (adb `svc wifi disable` / `svc data disable`, or the phone's airplane toggle).

## Where it hooks in (checked 2026-11-23 against the code)
- **One door for reads and writes**: `api/client.js post()` and `api/endpoints.js`. Put the cache (reads) and the outbox (writes) here, so screens keep calling the same functions.
- **Case saves** all pass through `CaseContext.savePatient` (it merges onto the record and sends `payload.ID`). Offline it would: save the merged record locally, queue the send, and update `record` at once. A new patient needs a client UUID in `payload.ID` before the first save (today the server makes it).
- **Case loads** pass through `CaseContext.loadPatient` (`openPatient`). Offline it reads the cached record.
- **Network vs server error**: `post()` already throws `ApiError` with code 0 for network/timeout and a real code for server answers, so "retry or give up" can be decided from `code`. A 401 already runs the session-expired handler: offline sync must not sign the doctor out while the queue is non-empty.
- **Lists**: `useDashboardData` and `ProcedureListScreen` call `getPatients` / `getAppointments` / `getTodos`; they already keep old data when a call fails, which is the same behaviour offline needs.
- **Drafts** (`utils/drafts.js`, `useDraft`) become the first version of the outbox for existing cases; the queue replaces them step by step.
- **Missing today**: no network-status library and no database library (`package.json` has only AsyncStorage). Both are new native installs, one rebuild.
- **Baseline before starting**: lint clean, 30 suites / 148 tests pass, no hex or `.ts` files in `src`.

## Risks
- Largest feature so far; touches almost every screen. Keep it as one layer under `CaseContext` / `endpoints.js`.
- **Data safety**: patient records stored on the phone need encryption or at least an app lock; a lost phone is the main risk.
- Another device or the old app changing the same case is the one real conflict case.
- A patient created offline and never synced exists only on that phone: show it clearly and warn before sign-out or clearing storage (clearing storage would delete it).

## Not decided yet
- Which database library (check React Native 0.87 support and encryption options before choosing).
- Whether doctors can sign out offline while changes are waiting (suggested: warn, then keep the queue).
- How long to keep closed cases in the local store.

## Built vs. still to do (2026-11-25)
- Built: SQLite store with a memory fallback for tests, cached lists and cases, prefetch of every open case, outbox with coalescing, automatic sync (sign-in, reconnect, app foreground, 45 s timer), offline new patients and appointments with client IDs, three-way merge with a per-stage conflict screen, banner and Sync screen, sign-out keeps unsynced work.
- To do: rebuild the Android app, then test on a phone in airplane mode (open case, edit, close case, new patient, new appointment, reconnect, force a conflict from a second device); SQLCipher encryption later; a closed-case retention rule (closed cases are only cached when opened); To-Do tick / delete still local.
