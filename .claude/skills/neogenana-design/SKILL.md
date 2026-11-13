---
name: neogenana-design
description: Design and build NeoGenAna React Native screens and components using the project's theme tokens, typography, spacing and shared components. Use whenever creating or restyling a screen, card, form, header, list or any UI in this repo.
---

# NeoGenAna design skill

Build every screen from the project's theme and shared components so colors can later come from an API and the app stays visually consistent. Light and dark theme (deep navy). Pure `.js`. Read `CLAUDE.md` for the rules; this skill is the how-to.

## Workflow for a new screen
1. **Pick a reference**: Login / Forgot Password (forms, hero art), Home (dashboard with stats, section cards, lists). `AppointmentScreen.js` is the reference for flat (no-card) screens with a calendar, list and form sheet.
2. **Skeleton**
   ```jsx
   const { colors } = useTheme();
   <View className="flex-1" style={{ backgroundColor: colors.surface }}>
     <AppStatusBar />
     <SafeAreaView edges={['top']} className="flex-1" style={{ backgroundColor: colors.surface }}>
       <AppHeader title="Screen name" />          {/* drawer screens */}
       <ScrollView contentContainerStyle={{ paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
         ...sections...
       </ScrollView>
     </SafeAreaView>
   </View>
   ```
   Auth-style screens (logo on top, hero art, form with 24 px side padding) copy the structure of `LoginScreen.js`.
3. **Compose from shared components** (table below). Use `SectionCard` for any titled block, `StatCard` rows for metrics, `StatusPill` for status, `ThemedInput` for fields, `PrimaryButton` for actions.
4. **Register the screen** in `src/navigation/AppNavigator.js` once (a drawer screen for in-app pages, or a stack screen for auth/modal flows). Add a drawer entry in `AppDrawerContent.js` with `DrawerRow` if it needs a menu item.
5. **Verify**: `npm run lint` (0 problems), `npm test`, no hex/rgb literals, readable at 360 px wide.

## Color tokens (`const { colors } = useTheme()`)
Base roles, the only ones the API overrides:

| Group | Tokens |
|---|---|
| Brand | `primary`, `primaryDark`, `primaryLight`, `accent`, `accentLight`, `secondary` |
| Surfaces | `background` (page tint), `surface` (cards, screens), `surfaceAlt` (headers, inputs, toolbars), `border`, `divider` |
| Text | `textPrimary`, `textSecondary`, `textMuted`, `textOnPrimary` |
| Status | `success`, `warning`, `error`, `info` |

Derived automatically (do not hardcode their values):
`primarySoft`, `primaryBorder`, `successSoft/Border`, `warningSoft/Border`, `errorSoft/Border`, `infoSoft/Border`, `secondarySoft/Border`, `accentSoft`, `shadow`, `overlay`, plus aliases `cardBg`, `cardBorder`, `subtleBg`, `statusSuccess`, `statusError`, `statusPending`, `statusCancelled` (+ `...Bg`).

Usage guide
- Page/section backgrounds: `surface`; header strips and input fills: `surfaceAlt`; hairlines: `divider`; control borders: `border`.
- Primary action: `primary` fill with `textOnPrimary`, or the "soft" look (`primaryLight` fill, `primary` border, `primaryDark` text) which is the app's signature button.
- Emphasis text `textPrimary`, supporting text `textSecondary`, hints/placeholders `textMuted`.
- Need a tint? `colors.tint(color, 0.08)` and `colors.shade(color, 0.2)` from `useTheme()` (mode-aware: white and darker in light, surface and lighter in dark), `withAlpha(color, 0.4)` from `utils/colors`. Never type a hex. Artwork needs a `-dark` variant or a `useBackdrop()` color map (see `BrandLogo`), not a white plate.
- Status colors map to roles, not hues: warning=orange, success=green, error=red, info=blue, secondary=purple.

## Typography (`utils/typography.js`)
| Token | Size / weight | Use |
|---|---|---|
| `h1` | 28 / 700 | Screen titles on auth screens |
| `h2` | 22 / 700 | Hero greeting |
| `h3` | 18 / 600 | Card titles, stat values |
| `subtitle` | 16 / 600 | Section titles |
| `button` | 16 / 700 | Large button text |
| `body` / `bodyBold` | 14 / 400, 600 | Paragraphs, inputs |
| `label` | 12 / 700 (+0.4 spacing) | Field labels, chips |
| `caption` | 12 / 400 | Helper text |
| `tiny` | 11 / 500 | Badges, metadata |

`font(size, weight)` returns `{ fontSize, fontFamily, fontWeight }` for text that needs an exact size. Weights are 400, 500, 600 or 700 only. Combine with color: `style={[typography.body, { color: colors.textSecondary }]}`.

## Spacing, shape, elevation (`utils/theme.js`)
- `spacing`: xs 4, sm 8, md 12, lg 16, xl 24, xxl 32. `radius`: sm 8, md 12, lg 16, xl 20, pill 999.
- `shadow(colors.shadow, 'sm' | 'md' | 'lg')` for elevation; hero/colored cards may use `shadow(colors.primary, 'md')`.
- `TOUCH_TARGET = 44`. Add `hitSlop` when the visual is smaller.
- Cards: `radius.lg`, 1 px `colors.border`, `surface` fill, 16 px side margin, 16 px top margin between cards.

## Shared components
| Component | Key props | Notes |
|---|---|---|
| `AppHeader` | `title`, `subtitle`, `right`, `onBack` | Menu button opens the drawer itself. `HeaderIconButton` (44 px) is exported for the `right` slot. |
| `PrimaryButton` | `title`, `onPress`, `variant` (`primary` `soft` `secondary` `outline` `ghost`), `size` (`sm` `md` `lg`), `icon`, `iconPosition`, `loading`, `disabled` | Sets role/label/state for accessibility. `soft` + `lg` is the main CTA. |
| `ThemedInput` | `label`, `value`, `onChangeText`, `placeholder`, `error`, `leftIcon`, `rightIcon`, `onRightIconPress`, `rightIconLabel`, `uppercaseLabel`, `plainLabel`, `strongIcon`, `iconTone`, `kind`, `min`, `max`, `format`, `marginBottom`, `large`, `compact`, `inputStyle`, `containerStyle` + any TextInput prop | Default = tall form field with icon chip. `compact` = small bordered field for modals/dense forms. |
| `SectionCard` | `title`, `subtitle`, `actionLabel`, `onActionPress`, `headerRight`, `flat`, `toolbar`, `children` | Tinted header with optional soft action button; `flat` removes the card frame (full width, no border/shadow); `toolbar` slot for search/filters. Export `EmptyState({ message })` for empty lists. |
| `SearchBar` | `value`, `onChangeText`, `placeholder`, `accessibilityLabel`, `style`, `icon` (default Search) + TextInput props | 40 px, clear button when non-empty. Keep placeholder short when sharing a row (about 10 characters next to three chips). |
| `FilterChip` | `label`, `selected`, `onPress`, `soft` | 36 px segmented/filter chip; `soft` makes the selected look the soft button (Dashboard). |
| `StatusPill` | `label`, `tone` (`info` `success` `warning` `error` `secondary` `neutral`), `dot`, `bordered` | Never pass colors; pick a tone. |
| `StatCard` | `value`, `label`, `icon`, `tone` (`info` `success` `warning` `error` `secondary` `closed`), `valueSize` | Use in a `flex-row` with `gap: 8`; 4 across fit a phone. |
| `CalendarPicker` | `selectedKey`, `onSelect`, `markedKeys` | Month grid built from today's date; keys are `'YYYY-MM-DD'`. Also exports `toDateKey`, `formatDateLabel`. |
| `TimeField` | `label`, `value`, `onChange`, `error`, `placeholder`, `compact` | Looks like `ThemedInput`; opens an hour / minute / AM-PM sheet. Value format `'hh:mm AM'`. |
| `ConfirmDialog` / `useConfirm` | `const { confirm, dialog } = useConfirm()`; render `{dialog}` once; `confirm({ title, message, confirmLabel, tone ('danger' red, 'primary' blue), icon ('delete' 'signout' 'lock' 'warning' 'question'), onConfirm })` | Centered dialog; tap outside or Cancel closes. Use for every delete / remove and irreversible step. |
| `FormHero` | `icon`, `initials`, `title`, `subtitle`, `badge` | Hero banner for form screens, same look as Home (soft primary, dashed avatar ring). |
| `FormHeading` | `title`, `note` | Plain group heading (title + primary/accent bar) for flat forms. |
| `SelectField` | `label`, `value`, `options` (strings), `onChange`, `placeholder`, `searchable`, `tall`, `leftIcon`, `strongIcon`, `iconTone`, `error` | Dropdown list under the field (above when no room), tap outside closes; search box when more than 8 options; `tall` for the icon form look. |
| `HeroBanner` | `badge`, `title`, `subtitle`, `icon`, `tag` | Soft-primary banner on Dashboard and Appointment. |
| `SheetHeader` / `AccentBar` / `SheetBackdrop` | `title`, `marginBottom` | Bottom-sheet title with the primary + accent bar; `AccentBar` alone for custom headers; `SheetBackdrop` (`onPress`) goes first inside a sheet overlay so tapping outside closes it. |
| `ChipGroup` | `options`, `selected`, `onToggle`, `severity` | Multi-select pill chips with check icon; a selected chip takes a stat card color (cycled). |
| `OptionGroup` | `label`, `options` (strings or `{value,label}`), `value`, `onChange`, `marginBottom`, `compact` | Single-select soft pills (replaces radios); tapping the selected one clears it. |
| `HeartbeatLoader` | `size` (`sm` `md` `lg`), `color` | ECG-trace loader (comet runs along the line); use instead of `ActivityIndicator`. |
| `LoadingOverlay` | `visible`, `message` | Full-screen Modal with the loader for API waits; blocks touches and back. |
| `StepTabs` | `tabs` (`[{label, icon}]`), `activeIndex`, `onChange` | Numbered tab strip that slides to center the active tab; draggable. |
| `StageMenu` | `stages`, `activeIndex`, `isDone`, `onSelect` | Header button that opens a narrow card with the procedure stages as a vertical timeline. |
| `ActionBar` | `actions` (`[{label, icon, color, onPress, disabled, weight}]`) | Pinned floating white bottom bar, equal columns of icon over label with dividers. Used by `WizardShell` (Prev / Chart / Next) and Preview (Back / Print / Close). |
| `WizardShell` | `title`, `tabs`, `activeIndex`, `onTabChange`, `patientName`, `onPrevFromFirst`, `onFinish`, `finishLabel`, `overlay`, `children` | Multi-step procedure frame: header, |
| `ToneButton` | `title`, `tone`, `icon`, `size` (`sm` `md`), `onPress` | Button for colorful cards: white fill, tone-colored border, icon and text. Use instead of `PrimaryButton` on tinted cards. |
| `IconBadge` | `icon`, `tone`, `size`, `iconSize` | Round gradient icon badge from the stat cards; also the icon in `Panel large` headers. |
| `LineChart` | `series` (`[{label, values, tone}]`), `labels` | SVG line chart in theme colors (`tone` primary or error) with grid, dots and legend. |
| `AppointmentFormModal` | `visible`, `editing`, `initial`, `dateLabel`, `onClose`, `onSave(details)` | Add/edit appointment bottom sheet shared by Appointment and Dashboard; also exports `EMPTY_APPOINTMENT`, `STATUS_OPTIONS`. |
| `BpField` | `label`, `value`, `onChangeText`, `error` | Blood pressure as Sys / Dia boxes (one real input slides from Sys to Dia after 3 digits or the keyboard Next key); value is the text "120/80". |
| `DateField` | `label`, `value`, `onChange`, `error`, `slash`, `notFuture`, `yearButtons`, `compact`, `strongIcon`, `iconTone`, `plainLabel`, `marginBottom` | Date input that opens a calendar sheet (`CalendarPicker`). Value is YYYY-MM-DD, or DD/MM/YYYY with `slash` (birth, operation and past-operation dates; `notFuture` refuses later days, `yearButtons` jumps a year). `compact` = small field without icon. |
| `SignaturePad` | `strokes`, `onChange`, `readOnly`, `height` | Finger signature (PanResponder + react-native-svg, no native module); strokes are point arrays. Comment & Close signs with it. |
| `DrawerRow`, `DrawerGroupHeader`, `DrawerSubItem` | `label`, `icon`, `active`, `onPress` (+ `open`, `level`, `variant`, `iconSize`; group headers also take `active`) | Menu rows for `AppDrawerContent`. Selected = rounded soft-primary pill with primary border; a collapsed group shows it when a child is selected. |

Rules for components
- Take colors from `useTheme()`; take status looks from a `tone` prop, never from color props.
- Layout via `className`, theme colors via `style`.
- Give interactive elements `accessibilityRole`, `accessibilityLabel` and state.
- New component only if the pattern repeats; put it in `src/components`, export default, document it in the table above.

## Recipes
**Dashboard section**
```jsx
<SectionCard title="Title" subtitle="Helper text" actionLabel="Add" onActionPress={...}
  toolbar={<SearchBar value={q} onChangeText={setQ} placeholder="Search..." />}>
  {items.length === 0 ? <EmptyState message="Nothing found" /> : items.map(...)}
</SectionCard>
```
**Stats row**
```jsx
<View className="flex-row" style={{ marginHorizontal: 16, marginTop: 12, gap: 8 }}>
  <StatCard value={4} label="Procedures" icon={Users} tone="warning" />
  <StatCard value={2} label="Open" icon={Activity} tone="info" />
</View>
```
**Form screen**: logo header, 16:9 hero, then `paddingHorizontal: 24` stack of `ThemedInput` (`uppercaseLabel`, `leftIcon`), a text link row, and a `PrimaryButton variant="soft" size="lg"`.
**List row**: 16 px horizontal / 12 px vertical padding, `borderBottomColor: colors.divider`, name in `typography.bodyBold`, meta in `typography.caption` + `textSecondary`, status as `StatusPill`.

## Do not
- Hardcode hex/rgb, import `colors` statically, branch on `isDark` to pick colors (tokens already adapt), create `.ts/.tsx`, use `fontWeight: '800'`, or write bare `fontSize` in screens.
- Duplicate a header, field or card style inline when a shared component exists.
- Change existing screens' look unasked.

## Checklist before finishing
- [ ] Only theme colors/helpers, no literals
- [ ] Shared components used; typography via tokens or `font()`
- [ ] 44 px touch targets, labels on icon buttons
- [ ] Looks right at 360 px width; no text clipped (long text uses `numberOfLines`/`flexShrink`)
- [ ] Route registered once; lint 0 problems; tests pass
