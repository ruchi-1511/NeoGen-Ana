# Archived Tutorial illustrations (version 1)

Backup of the first set of Tutorial slide pictures (checklist phone with hand, ECG monitor with
syringe, report card with hospital), kept at the user's request when they were redesigned.

- `TutorialIllustrations.v1.js` - PreOpIllustration, IntraOpIllustration, RecoveryIllustration
- `useBackdrop.v1.js` - the backdrop colour mapper as it was with them

To restore: copy `TutorialIllustrations.v1.js` over `src/components/illustrations/TutorialIllustrations.js`
(and `useBackdrop.v1.js` over `useBackdrop.js`). The pictures are drawn with react-native-svg and use only fixed colours.

## Also archived
- `LoginHeroIllustration.v1.js` - an older Login artwork component nothing imported (moved out of `src`, unused).

## Version 2 (current flat illustrations, backed up before trying animated scenes)
Flat pictures with soft grey-blue edges plus the 4th offline slide (phone, no-signal badge, cloud sync).

- `TutorialIllustrations.v2.js` - PreOpIllustration, IntraOpIllustration, RecoveryIllustration, OfflineIllustration
- `useBackdrop.v2.js` - the backdrop colour mapper used with them
- `slides.v2.js` - the 4 slides (wording that matches the app) wired to these pictures
- `TutorialSlide.v2.js` - the slide layout that renders them

To restore: copy each file back over its `src` copy (`src/components/illustrations/`, `src/screens/onboarding/`) without the `.v2`.

## Clay 3D attempt (removed)
`clay-v3/ClayKit.js` and `ClayScenes.js`: animated clay-style scenes that were built into the Tutorial and then removed at the user's request (the Tutorial is back on v2). Kept only for reference.
