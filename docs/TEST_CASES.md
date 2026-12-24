# NeoGenAna — Full App Test Cases

Manual test cases for the whole app, written against the app as it is on 2026-12-01.
Run them on a real Android phone (debug build with Metro, or a release build once HTTPS is set up).

**How to use**
- Each case has an ID, steps and the expected result. Mark each one Pass / Fail / Blocked and add a note.
- **P1** = must pass before any release; **P2** = important; **P3** = polish.
- "Toast" = the banner at the top of the screen. "Strip" = the coloured bar inside a card.
- Use a test doctor account and test patients whose names start with "ZZ". The server has no delete, so test data stays on it.

**Before you start**
- The phone has the latest build installed, and the server `http://192.168.1.35:3001` answers.
- You have a doctor account that has credits, and a way to set credits to 0 and to 2 (ask the hospital admin, or edit the database).
- A second doctor account, to test two doctors on one phone.
- Automated checks pass: `npm run lint` (0 errors, 0 warnings) and `npm test` (all suites).

---

## 1. First launch and Tutorial

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| TUT-01 | P1 | Tutorial shows on first install | Clear the app data (or install fresh) and open the app | The native splash shows, then the Tutorial's first slide |
| TUT-02 | P2 | Swipe through the slides | Swipe left through every slide | Each slide shows its picture and text; the dots follow the swipe |
| TUT-03 | P1 | Skip | Tap Skip on any slide | Opens Login |
| TUT-04 | P1 | Finish | Go to the last slide and tap the finish button | Opens Login |
| TUT-05 | P1 | Tutorial only once | Close the app fully and open it again | Opens Login (or the Dashboard if signed in), with no Tutorial |
| TUT-06 | P3 | Dark mode pictures | Set the phone to dark mode and clear the app data | The pictures read well on the navy background, with no white plates |

## 2. Login

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| LOG-01 | P1 | Empty submit | Tap Sign In with both fields empty | Red messages under both fields; toast "Please fix the highlighted fields."; no request is sent |
| LOG-02 | P1 | Error clears while typing | After LOG-01, type in the e-mail field | That field's red message goes away |
| LOG-03 | P1 | Wrong password | Enter a valid e-mail and a wrong password, then Sign In | The "Signing in" loader, then an error toast with the server's message; you stay on Login |
| LOG-04 | P1 | Correct sign-in | Enter valid details and Sign In | Loader, success toast, then the Dashboard |
| LOG-05 | P1 | Superadmin rejected | Sign in with a superadmin account | Refused with a toast; no Dashboard |
| LOG-06 | P1 | Session is kept | Sign in, close the app fully and open it again | Opens straight on the Dashboard |
| LOG-07 | P2 | Keyboard does not hide fields | Tap the password field | The field stays visible above the keyboard |
| LOG-08 | P2 | No network at sign-in | Turn on airplane mode and try to sign in | An error toast that there is no connection; you stay on Login |
| LOG-09 | P3 | Logo and hero in dark mode | Switch the phone to dark mode on Login | Light-lettered logo, and the hero has no white box |

## 3. Forgot Password

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| FP-01 | P2 | Open and go back | Tap "Forgot password" on Login, then go back | Opens the screen; back returns to Login |
| FP-02 | P2 | Invalid e-mail | Enter "abc" and submit | Red message under the field; no request |
| FP-03 | P2 | Valid e-mail (**known issue**) | Enter a real e-mail and submit | **Today:** "Something went wrong." because the server has no `/auth/forgotPassword` route (404). **When the server adds it:** loader, then the "reset link sent" card |

## 4. Session and sign-out

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| SES-01 | P1 | Sign out from the drawer | Drawer, then Sign Out, then confirm | Confirm dialog; then Login; back does not return to the app |
| SES-02 | P2 | Cancel sign-out | Drawer, then Sign Out, then Cancel | You stay where you were |
| SES-03 | P1 | Expired session | Make the token invalid on the server (or wait for expiry) and pull to refresh the Dashboard | One toast "Your session has expired", then Login. Unsaved form drafts are kept |
| SES-04 | P1 | Sign-out warns about waiting changes | Make a change offline (see section 16) and sign out before it uploads | The dialog warns that changes are not uploaded yet |
| SES-05 | P1 | Two doctors on one phone | Doctor A signs in, adds a to-do, opens a case, signs out. Doctor B signs in | B sees none of A's to-dos, lists or saved cases. When A signs in again, A's to-dos are still there |

## 5. Drawer and navigation

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| NAV-01 | P1 | Drawer opens only from the menu icon | Swipe from the left edge, then tap the menu icon | The swipe does nothing; the icon opens the drawer |
| NAV-02 | P1 | Drawer header | Open the drawer | Shows the doctor's full name, initials, role, e-mail and hospital; nothing is hard-coded |
| NAV-03 | P1 | Menu rows | Tap Dashboard, Procedure, Appointment and My Profile in turn | Each opens its screen, and the highlight follows the current screen |
| NAV-04 | P1 | Procedure row reopens the last stage | Work on Drugs Given, go to the Dashboard, then tap the drawer's Procedure row | Reopens Drugs Given for the same patient |
| NAV-05 | P1 | Dark Mode switch | Toggle Dark Mode in the drawer footer | The whole app switches; Profile > Appearance shows the same choice |
| NAV-06 | P2 | Android back | Open screens in the order Dashboard, Appointment, Profile, then press back twice | Returns to Appointment, then the Dashboard |
| NAV-07 | P2 | Back on a wizard | Inside Pre-Operative on tab 3, press Android back | Goes to tab 2 first, then acts like Prev |
| NAV-08 | P3 | Drawer artwork | Open the drawer | Faint medical icons float behind the header; they stop when the drawer closes |

## 6. Dashboard

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| DB-01 | P1 | First load | Open the Dashboard | Grey pulsing placeholders, then real data; no "0" or "No matching" flashes first |
| DB-02 | P1 | Greeting and banner | Look at the hero banner | First name only, at most 2 lines; green badge "LIVE PRACTICE OVERVIEW • <date>"; correct open-case count |
| DB-03 | P1 | Stat cards | Compare Total, Open, Closed and Credits with the server | The numbers match and roll up on first load |
| DB-04 | P1 | Pull to refresh | Pull down | Spinner in theme colours; the data reloads |
| DB-05 | P2 | One call fails | Make one list fail (for example, stop the server mid-load) | That card keeps its earlier list, and a toast "Could not refresh ..." |
| DB-06 | P1 | Bell | Tap the bell | Opens the Sync screen. The dot shows (and pulses) only when something waits, failed or conflicts |
| DB-07 | P2 | Reload on return | Add an appointment elsewhere, come back to the Dashboard | Data reloads on focus |

### 6a. Start New Procedure card

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| PC-01 | P1 | Preview list | Look at the card with more than 5 patients | "Showing 5 of N patients, newest first", 5 rows and a "View all N procedures" button |
| PC-02 | P1 | Search | Type part of a patient's name | The list filters as you type |
| PC-03 | P1 | Status chips | Tap All, Open and Closed | The list filters by status |
| PC-04 | P1 | Date range | Set a Start Date and End Date | Only procedures in the range; End Date cannot be before Start Date (those days are greyed) |
| PC-05 | P1 | Open-case row | Tap "Start Anesthesia Case" on an Open row | Pre-Operative opens with a back arrow to the Dashboard |
| PC-06 | P1 | Closed-case row | Tap "View Case" on a Closed row | The case opens read-only; the header pill says Closed (green) |
| PC-07 | P1 | View Chart | Tap View Chart on a row | Monitoring Graph opens for **that** patient |
| PC-08 | P1 | All Procedures screen | Tap "View all N procedures" | Opens All Procedures with the same filters already set; the full list; pull to refresh; back arrow to the Dashboard |
| PC-09 | P2 | Case from All Procedures | Open a case from All Procedures, then press the back arrow | Returns to All Procedures; the drawer keeps Dashboard highlighted |
| PC-10 | P1 | No results | Search for "xxxxxx" | Empty state with an icon and a "No matching" message |

### 6b. Credits

Set the account's credits with the hospital admin before each case.

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| CR-01 | P1 | Enough credits (more than 3) | Open the Dashboard | No strip; the New Procedure button shows; the Credits card shows the remaining credits |
| CR-02 | P1 | Low credits (1 to 3) | Set 2 credits and refresh | Amber strip "Only 2 credits left. Ask your admin for more." The button stays |
| CR-03 | P1 | No credits | Set 0 credits and refresh | Red strip "New procedures paused. No credits left." with a lock; the button is replaced by a red "0 credits" pill; the Credits card turns red |
| CR-04 | P1 | Details | Tap "Details ›" on the strip, or the pill | Profile opens, showing Total, Used and Left |
| CR-05 | P1 | New Procedure is checked first | With credits, tap New Procedure | The button shows its loader briefly, then a new case opens |
| CR-06 | P1 | Credits run out between loads | Load the Dashboard with credits, set 0 on the server, then tap New Procedure | Toast "No credits left. Ask your hospital admin to add credits."; no case starts; the strip appears |
| CR-07 | P1 | Drawer Procedure with no case open | 0 credits, no case open: tap the drawer's Procedure row | The same toast, then the Dashboard (with the strip) |
| CR-08 | P1 | An open case is never blocked | 0 credits, a case already open: tap the drawer's Procedure row | Reopens the case with no check |
| CR-09 | P2 | Existing cases always open | 0 credits: tap Start Anesthesia Case on an Open row | Opens normally |
| CR-10 | P2 | Check cannot answer | Offline with no earlier credit answer: tap New Procedure | The case starts (the server decides on save) |
| CR-11 | P2 | Save at 0 credits (**unknown**) | 0 credits, create a new patient by another route and save | Record what the server says; the message must show in the save toast and on the Sync screen |

### 6c. Upcoming Procedures card

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| UP-01 | P1 | List | Look at the card | Count line "n appointments"; fixed height; scrolls inside the card |
| UP-02 | P1 | Overdue first | Have an Active appointment dated yesterday | It shows first with an amber "Overdue" pill; still editable |
| UP-03 | P1 | Missing details | Have an appointment without a procedure or hospital | No empty line and no "undefined yrs"; a dash when both hospital and doctor are missing |
| UP-04 | P1 | Edit | Tap the pencil on a row | The appointment form opens on the Dashboard, filled in |
| UP-05 | P2 | Duration | Have a 30-minute old-app appointment | Shows "30 min"; 1.5 hours shows "1 hr 30 min" |
| UP-06 | P2 | Doctor's name | Have an old-app appointment with the doctor's e-mail | Shows the doctor's full name |

### 6d. To-Do card (stored on the phone only)

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| TD-01 | P1 | Add | Type a task and tap Add | It appears at once |
| TD-02 | P2 | Empty add | Tap Add with an empty box | Nothing is added |
| TD-03 | P1 | Tick | Tick a task | The tick pops and the text gets a line through |
| TD-04 | P1 | Delete | Delete a task, then confirm | Confirm dialog; the task is removed |
| TD-05 | P1 | Survives a restart and sign-out | Add a task, sign out, sign in again | The task is still there |
| TD-06 | P2 | Pull to refresh keeps ticks | Tick a task, pull to refresh | Still ticked |

## 7. Appointments

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| AP-01 | P1 | Calendar and list | Open Appointment | Calendar card and the list; tapping a day filters to that day |
| AP-02 | P1 | Add: required fields | Open the form and Save while it is empty | Red messages and toast "Please fix the highlighted fields." |
| AP-03 | P1 | Add: past date blocked | Open the date picker | Days before today are greyed and cannot be picked |
| AP-04 | P1 | Add: success | Fill every field and Save | Toast "saved"; the row appears in the list and on the Dashboard |
| AP-05 | P1 | Doctor field (Doctor role) | Signed in as a Doctor | The Doctor field is fixed to you, with no list |
| AP-06 | P2 | Doctor field (other role) | Signed in as Admin or another role | Picks from every hospital user by full name; a search box appears for lists over 8 |
| AP-07 | P1 | Edit | Edit an appointment and Save | The change shows everywhere |
| AP-08 | P1 | Close and Cancel | Mark one Close, then mark one Cancel | Confirm dialog each time; Close is green, Cancel is red |
| AP-09 | P2 | Delete = Cancel | Delete an appointment | It becomes Cancelled (there is no delete endpoint) |
| AP-10 | P2 | Search | Search by patient or doctor name | The list filters |
| AP-11 | P2 | Sheet closes on outside tap | Tap the dim area outside the form | The sheet closes |
| AP-12 | P2 | Buttons above the nav bar | Phone with 3-button navigation | The sheet's buttons are never under the bar |

## 8. Profile, Appearance and Change Password

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| PR-01 | P1 | View-only | Open My Profile | Doctor and hospital details are read-only (a dash when empty); the note says "Ask your hospital admin to change these details"; no Save |
| PR-02 | P1 | Credits | Look at the Credits section | Total / Used / Left (Left red at 0); history newest first, each row "+n" with its date |
| PR-03 | P1 | Theme | Choose Light, Dark, then System | Applies at once; survives a restart with no flash of the other theme |
| PR-04 | P1 | Text size | Choose Small, Normal, Large | Every screen redraws at the new size; survives a restart |
| PR-05 | P2 | Large text on every screen | Large: visit every screen | Nothing is cut off or overlapping (open follow-up 8) |
| CP-01 | P1 | Open | Profile > Account > Change Password | Opens; back arrow returns to Profile; the drawer keeps My Profile highlighted |
| CP-02 | P1 | Validation | Submit empty, then a short password, then a mismatched confirm | Red messages under the fields; nothing is sent |
| CP-03 | P1 | Wrong old password | Enter a wrong old password | Error toast with the server's message |
| CP-04 | P1 | Success | Valid old and new passwords, then confirm the dialog | Success toast; sign in with the new password works |
| CP-05 | P2 | Show passwords | Toggle Show passwords | All three fields show or hide their text |

## 9. Procedure: general behaviour (all stages)

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| PG-01 | P1 | New case unlocks step by step | New Procedure: look at the tabs and the stage menu | Unopened steps are dimmed and cannot be tapped; Next opens the next one |
| PG-02 | P1 | Existing case opens anywhere | Open a saved case | Every tab and stage can be opened |
| PG-03 | P1 | Save on Next | Fill a step and tap Next | Loader, a green "Saved" tick, then the next step |
| PG-04 | P1 | Failed save stays | Stop the server mid-case (wifi on) and tap Next | Within ~12 s the change goes to the outbox (see 16). If the server refuses: you stay, an error toast and a red "Not saved yet" bar with Retry |
| PG-05 | P1 | Retry | After PG-04 (refused), fix the cause and tap Retry | Saves and stays on the step |
| PG-06 | P1 | Stage menu | Tap the grid icon in the header | A timeline of 12 stages: done = green check, current = "Now" with a breathing halo, unused stages greyed by the plan |
| PG-07 | P1 | Chart button | Tap Chart in the bottom bar | Monitoring Graph for this patient; back returns |
| PG-08 | P1 | Starts at the top | Scroll down a tab, switch tabs, come back | Every tab opens at the top |
| PG-09 | P1 | Closed case is read-only | Open a Closed case | Nothing can be edited or saved; every stage shows as done |
| PG-10 | P2 | Keyboard | Type in a field near the bottom | The field rises above the keyboard; the Prev / Next bar hides while the keyboard is open |
| PG-11 | P2 | Header pill | Look at the header | Patient name with a slim Open (blue) or Closed (green) pill; "New patient" before a name is typed |
| PG-12 | P2 | Numbers out of range | Type 300 in Pulse or SpO2 | A red message at once while typing; Next still works (except on Patient Profile, see PRE-02) |

### 9a. Drafts and leaving with unsaved entries

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| DR-01 | P1 | Draft restored | In a saved case, type in a step, close the app fully without saving, then reopen the step | Toast "Unsaved entries restored." and a blue "restored on this step" bar with Discard |
| DR-02 | P1 | Discard | Tap Discard and confirm | The form goes back to the saved values; the bar goes |
| DR-03 | P1 | Save clears the draft | Restore a draft, then Next | Saved; the draft does not come back |
| DR-04 | P1 | Leave guard | Type in a step, then tap the drawer's Dashboard | "Leave without saving?" with Stay / Leave |
| DR-05 | P2 | No prompt when nothing changed | Open a step, change nothing, leave | No prompt |
| DR-06 | P2 | New unsaved patient | Type on Patient Profile of a new case (not saved) and leave | The prompt warns the entries will be lost; no draft afterwards |
| DR-07 | P2 | Sign-out clears drafts | Have a draft, sign out on purpose, sign in | The draft is gone (an expired session keeps it, see SES-03) |

## 10. Pre-Operative (8 tabs)

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| PRE-01 | P1 | Patient Profile required fields | Tap Next on an empty Patient Profile | Blocked; Name, Age, Age unit, Gender, Weight, Height, Patient ID No and Pre-op assessment date marked red; scrolls to the first error |
| PRE-02 | P1 | Out-of-range values | Age 200 (years), Weight 900 | Red messages; Next blocked with toast "Please check the highlighted Patient Profile values." |
| PRE-03 | P1 | Defaults for a new case | Start a new case | Today's date, your hospital and "Dr. First Last" as anaesthesiologist |
| PRE-04 | P1 | BMI | Enter Weight 70 and Height 170 | BMI shows (about 24.2) |
| PRE-05 | P1 | Dates | Pick a future assessment date; pick an operation date before the assessment | Both are blocked (greyed) |
| PRE-06 | P1 | First save creates the patient | Fill the required fields and Next | Saved; the patient appears on the Dashboard as Open |
| PRE-07 | P1 | Medical History entries | Yes on an illness, Add Entry with a medicine (name, dose, unit, frequency "101") | Frequency becomes "1-0-1"; the medicine shows as a tinted pill; a row with details but no name is refused |
| PRE-08 | P2 | Past Operations limit | Add 10 operations | An 11th cannot be added |
| PRE-09 | P2 | Habits and Personal History | Answer and save | Values reload correctly after reopening the case |
| PRE-10 | P1 | Mark all normal | On General and Systemic Exam tap "Mark all normal" | Fills only unanswered questions; toast; answers you set yourself stay |
| PRE-11 | P2 | Severity colours | Pick a bad answer (for example Yes for an illness) | The chosen pill is red or amber; good answers are green |
| PRE-12 | P1 | Investigation | Enter Albumin and Globulin | The A/G ratio is calculated |
| PRE-13 | P2 | Blood pressure box | Type 12080 in BP | Shows "120/80"; the cursor moves to Dia by itself; Dia higher than Sys gives a message |
| PRE-14 | P1 | Advice consents | Answer NBM and the three consents | Yes = green, No = red; saved |
| PRE-15 | P1 | Reopen keeps everything | Close the app, reopen the case | Every tab shows what was saved |

## 11. Intra-Operative and routing by plan

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| IO-01 | P1 | Type of Anesthesia required | Next with no Type of Anesthesia | Blocked with a message |
| IO-02 | P2 | Time warning | Anesthesia In Time more than 2 hours before OT In Time (or 12 h apart) | Amber note (check AM / PM); Next still works |
| IO-03 | P1 | GA route | Plan GA, Next to the end of Intra-Op | Goes to General Anesthesia, then Drugs Given; Regional is greyed in the stage menu |
| IO-04 | P1 | Regional route | Plan Regional | Goes to Regional; General is used only if the block fails |
| IO-05 | P1 | Regional failed | On Regional choose "If No: General Anesthesia" | Saves first, then opens General Anesthesia; Prev returns to Regional |
| IO-06 | P1 | MAC route | Plan MAC | Goes straight to Drugs Given |
| IO-07 | P2 | Monitors | Choose monitors and save | They reload ticked |

## 12. Later stages

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| ST-01 | P1 | Regional | Add regional types with start times and drugs; save | Reload shows every block and its start time |
| ST-02 | P1 | General Anesthesia | Fill induction agents, airway and ventilation; save | Reloads exactly |
| ST-03 | P1 | Drugs Given (4 tabs) | Add drugs, fluids (500 / 1000 bags), blood, events | Saved and reloaded; empty rows dropped |
| ST-04 | P2 | Events warning | Clamp Release not after Clamp Start; Pump OFF not after Pump ON | Amber notes |
| ST-05 | P1 | Complication | Answer Yes / No and chips | Bad chips are red; saved |
| ST-06 | P1 | Duration totals | After entering fluids and blood in Drugs Given, open Duration | Totals are filled from the saved quantities; start times come from Intra-Op |
| ST-07 | P2 | Duration warnings | End time equal to the start, or 12 h after it; output with no input; output 5000 ml above input | An amber note for each; not blocking |
| ST-08 | P1 | Post-Op Complications | Answer and save | Reloads |
| ST-09 | P1 | Post-Op Pain | Add analgesics and epidural rows | Reloads |
| ST-10 | P1 | Recovery: nothing chosen | Open Recovery on a new case | "– / 14", "Shown once all 7 are chosen", pill "0 of 7 chosen" |
| ST-11 | P1 | Recovery: partly chosen | Choose 4 criteria and Next | Allowed; the total is saved empty; Preview shows a dash |
| ST-12 | P1 | Recovery: all chosen | Choose all 7 with 2 points each | Shows 14 / 14 and Score Yes |
| ST-13 | P1 | Comment & Close | Write a comment, sign with a finger, Submit Comment | Saved at once; appears in the history with your name and time |
| ST-14 | P2 | Clear signature | Draw, then Clear | The pad empties (no confirm); a cancelled touch never leaves a stuck line |
| ST-15 | P2 | Old-panel signature | Open a case signed in the old web panel | The signature shows as a picture and is kept on save |

## 13. Preview, Print and Close case

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| PV-01 | P1 | Sections | Open Preview | Every stage as a collapsible card, the first open; empty values as a dash; Yes / No bold |
| PV-02 | P2 | Expand / Collapse all | Tap both | All open or close at once |
| PV-03 | P1 | Print | Tap Print | The Android print dialog with the report; Save as PDF (three-dot menu) gives a valid PDF |
| PV-04 | P1 | Close the case | Tap Close and confirm | Loader, green check with plus signs, toast, Dashboard; the case is now Closed and read-only |
| PV-05 | P2 | Cancel close | Tap Close, then Cancel | Nothing changes |

## 14. Monitoring Graph

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| MG-01 | P1 | Needs a saved patient | On a new, unsaved case tap Chart | Toast asks to save the Patient Profile first |
| MG-02 | P1 | Add a reading | Choose Pulse, enter 80 and a time, Add | Saved at once; the chart shows the point |
| MG-03 | P1 | Invalid reading | Enter 500 for SpO2 | A message under the field; not added |
| MG-04 | P2 | All chip | Tap All | Only monitors with 2 or more readings, in shorter charts |
| MG-05 | P2 | More chip | Tap More (18) | The optional monitors appear as extra chips |
| MG-06 | P1 | Closed case | Open the chart of a Closed case | Viewing works; adding is blocked with a toast |
| MG-07 | P1 | Right patient | View Chart on patient A, back, then View Chart on patient B | Shows B's readings only; unsent typed values are cleared |

## 15. Sync screen

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| SY-01 | P1 | All synced | Open Sync with nothing waiting | "Everything is synced" with a cloud-check icon and the last sync time |
| SY-02 | P1 | Waiting items | Make changes offline, open Sync | Each waiting change listed; "Sync now" |
| SY-03 | P1 | Refused item | Have the server refuse a save | Item marked failed with the server message and a Retry |
| SY-04 | P1 | Conflict | Edit the same field of a case on the phone (offline) and in the old web panel, then go online | The conflict shows per stage with Keep mine / Use server's; the choice is applied |
| SY-05 | P2 | Monitor readings never conflict | Add readings to the same monitor on both sides | Both sets are kept (merged), no question |

## 16. Offline (no connection or server down)

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| OF-01 | P1 | Banner | Turn on airplane mode | The banner under the header says offline; the hero badge says "OFFLINE OVERVIEW" in amber |
| OF-02 | P1 | Lists from the phone | Offline, open the Dashboard and Appointment | The last saved lists show |
| OF-03 | P1 | Open a case seen before | Offline, open a case opened earlier | Opens from the phone |
| OF-04 | P2 | Case never opened | Offline, open a case never opened on this phone | A clear message that it is not on this phone |
| OF-05 | P1 | Edit offline | Edit a stage and Next | Saved on the phone; the banner counts "1 change to upload" |
| OF-06 | P1 | New patient offline | New Procedure, fill Patient Profile, Next | Saved on the phone with an ID; shows in the list |
| OF-07 | P1 | New appointment offline | Add an appointment | Shows in the list; waits in the outbox |
| OF-08 | P1 | Restart offline | Close and reopen the app while offline | Still signed in; waiting changes still there |
| OF-09 | P1 | Back online | Turn airplane mode off | Uploads by itself; toast "n changes synced."; the banner goes; the badge turns green |
| OF-10 | P1 | Server down, wifi on | Stop the server and save a step | After at most ~12 s it is kept on the phone; later saves are instant; when the server is back it syncs within ~10 s |
| OF-11 | P2 | Newer save replaces older | Save the same stage twice offline | Only one waiting item for it |
| OF-12 | P2 | Sign-in needs the network | Sign out offline, try to sign in | An error toast; cannot sign in offline |

## 17. Work offline (the doctor's switch in the drawer)

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| WO-01 | P1 | Card when online | Open the drawer | A slim line "Online · synced" with a switch, above the menu |
| WO-02 | P1 | Switch on (online) | Turn the switch on | "Saving cases to phone..." with the heart loader, then the amber "Working offline" card; toast "Working offline. N open cases saved on this phone." |
| WO-03 | P1 | Nothing is sent | While on, open and save a case | Saved on the phone; the card shows "1 change saved on this phone" and "Go online and upload"; nothing reaches the server |
| WO-04 | P1 | Live actions blocked | While on, try Change Password | Toast "You are working offline. Go online in the menu to do this." |
| WO-05 | P1 | Stays on after restart | Reload the app | Still Working offline; the change still waits; nothing uploaded |
| WO-06 | P1 | Go online and upload | Tap "Go online and upload" | "Uploading 1..." then "Online · synced"; toast "1 change synced." |
| WO-07 | P2 | Go online with nothing waiting | Turn on, then off at once | Toast "Back online. Everything is synced." |
| WO-08 | P1 | Switch on with wifi off | Turn wifi off, then the switch on | Instant; toast "Working offline. Only cases opened before are on this phone." |
| WO-09 | P1 | Go online with wifi still off | Then turn the switch off | Toast "Online mode is on. Changes will upload when the connection is back."; card "No connection"; turns "Online · synced" by itself when wifi returns |
| WO-10 | P1 | Sign-out turns it off | Working offline, sign out and sign in | The switch is off; requests go out again |
| WO-11 | P2 | Banner and Sync screen | While on, look at the banner and open Sync | "Working offline · ..." and a "Go online" button on Sync |
| WO-12 | P2 | Attention lines open Sync | With a failed item or no connection, tap the slim line | Opens the Sync screen |

## 18. Look, dark mode and accessibility

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| UI-01 | P1 | Dark mode everywhere | Dark mode, visit every screen and sheet | Navy theme; all text readable; no white flashes or white boxes |
| UI-02 | P1 | Small phone (360 dp) | Run on a 360 dp-wide phone | Nothing is cut off; no horizontal scroll |
| UI-03 | P2 | Status bar | Switch themes | Status bar icons follow the theme |
| UI-04 | P2 | Touch targets | Try small icons (pencil, delete, X) | Easy to tap (44 px area) |
| UI-05 | P2 | TalkBack | Turn on TalkBack and move through Dashboard and a form | Every button and icon has a sensible label; switches read on / off |
| UI-06 | P3 | Motion | Watch buttons, rows, chips | Buttons shrink slightly when pressed; rows fade up; artwork moves only on the visible screen |
| UI-07 | P3 | Splash | Cold start on a tall phone and a normal phone | The splash fills the screen without squeezing |

## 19. Input formats (spot checks)

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| IN-01 | P2 | Names | Type digits in a name field | Digits are not accepted |
| IN-02 | P2 | Decimal | Type "12.5.3" in Weight | Only one decimal point |
| IN-03 | P2 | Date typing | Type 31022025 in a date field | Shows 31/02/2025 and a "date does not exist" message |
| IN-04 | P2 | Phone | Enter 9 digits | Message asks for 10 digits |
| IN-05 | P2 | E-mail | Type a space | Spaces are not accepted |
| IN-06 | P2 | Year | Type 123 | Stops at 2 digits |
| IN-07 | P2 | Required labels | Look at required fields | The label ends with a red " *" |

## 20. Release checks (before giving the app to doctors)

| ID | P | Test | Steps | Expected |
|---|---|---|---|---|
| RL-01 | P1 | HTTPS | Release build pointed at the real server | Every call works over HTTPS (plain http fails in release) |
| RL-02 | P1 | Fresh install | Install the release APK on a clean phone | Tutorial, Login and a full case work without Metro; pictures show |
| RL-03 | P1 | Full case end to end | Sign in, New Procedure, every stage, Preview, Print, Close | Every stage saves; the closed case is read-only; credits drop by one |
| RL-04 | P1 | Upgrade keeps data | Install the new build over the old one | Still signed in; waiting changes and to-dos kept |
| RL-05 | P2 | Uninstall warning (known) | Uninstall with changes waiting | Changes not uploaded are lost (by design); tell doctors to sync first |

---

## Known issues to expect (not failures)
- **FP-03**: the server has no Forgot Password route, so it always fails until the server adds it.
- **CR-11**: what the server does when saving a new patient at 0 credits is not known yet; record the result.
- Booking a 30-minute appointment from this app is not possible (whole hours only).
- The splash is white in dark mode.
- No dose-range warnings (they need limits from a clinician).

## Report template
| Section | Passed | Failed | Blocked | Notes |
|---|---|---|---|---|
| 1 Tutorial | | | | |
| ... | | | | |
| **Total** | | | | |

Build tested: ______ Phone and Android version: ______ Tester: ______ Date: ______
