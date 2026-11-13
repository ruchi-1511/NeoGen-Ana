# Project Rules & Design Guidelines

## 1. Programming Language & File Extension Standard
- **Pure JavaScript Only**: All source files in the project must be written in pure JavaScript (`.js`). 
- **NO TypeScript Files**: Do not create or convert files to `.ts` or `.tsx`. Any new components, screens, utilities, contexts, and hooks must use `.js`.

---

## 2. Context Management & Auto-Compact Rule
- **Auto-Compact Awareness**: Whenever tasks become lengthy, context is heavy, or before embarking on a new major milestone, trigger or suggest `/compact` to summarize and maintain a clean, high-performance context window.
- **Milestone Checkpoints**: Keep changes modular and self-contained so that context can be safely compacted without losing critical state.

---

## 3. Communication & Clarification Rule
- **Ask Before Assumptions**: If requirements are underspecified, ambiguous, or involve high-impact architectural choices, always ask the user questions first before proceeding with assumptions or heavy mutations.

---

## 4. Architecture & Directory Structure
All application source code lives inside `src/`:
```
src/
├── assets/
│   ├── fonts/           # Custom font files (.ttf/.otf)
│   ├── icons/           # App icons and SVGs
│   └── images/          # Raster images
├── components/          # Reusable UI design components
├── context/             # Global React Contexts (ThemeContext, etc.)
├── navigation/          # Navigation stacks and tabs (AppNavigator)
├── screens/             # Screen components
└── utils/               # Design tokens, typography, constants, helpers
    ├── colors.js        # Light & Dark theme tokens
    ├── Fonts.js         # Font family mappings
    └── typography.js    # Standardized type scale
```

---

## 5. Theming & Color Token Standards
- All dynamic colors must be accessed from `useTheme()` hook via `ThemeContext.js`.
- Never hardcode raw hex codes in components (e.g., `#ffffff`, `#1a1a1a`). Use semantic token names from `src/utils/colors.js`:
  - `background`: Screen base background
  - `surface`: Elevated cards / containers
  - `cardBg`, `cardBorder`: Card containers and borders
  - `textPrimary`, `textSecondary`, `textMuted`: Foreground text hierarchies
  - `primary`, `primaryDark`: Primary brand action colors
  - `accent`: Secondary brand accents
  - `border`: Divider and input borders
  - `statusSuccess`, `statusPending`, `statusCancelled`, `statusError`: State colors
  - Soft pill badges: `statusApprovedBg`, `statusPendingBg`, etc.

---

## 6. Typography & Font Scaling Rules
- **Disable Font Scaling**: Prevent Android & iOS device font scale accessibility settings from breaking layouts by enforcing:
  ```js
  Text.defaultProps = Text.defaultProps || {};
  Text.defaultProps.allowFontScaling = false;
  TextInput.defaultProps = TextInput.defaultProps || {};
  TextInput.defaultProps.allowFontScaling = false;
  ```
- **Consistent Type Scale**: Always use `src/utils/typography.js` tokens (`h1`, `h2`, `h3`, `body`, `caption`, etc.) paired with `src/utils/Fonts.js` (`Inter`, `Inter_Bold`, etc.).

---

## 7. Styling: NativeWind v4 + Inline Theme Styles
- **NativeWind for Structure**: Use Tailwind CSS utility classes via `className` for spacing, flexbox layouts, rounding, alignment, and sizing (e.g. `className="flex-1 p-4 items-center"`).
- **Theme Tokens for Dynamic Colors**: Combine `className` with `style` using theme tokens for dynamic light/dark colors:
  ```jsx
  <View 
    className="rounded-2xl p-4 border" 
    style={{ backgroundColor: colors.cardBg, borderColor: colors.cardBorder }}
  >
  ```

---

## 8. Icons & Visual Assets
- **Lucide Icons**: Standardize on `lucide-react-native` paired with `react-native-svg` for all iconography.
- Maintain consistent icon stroke width (e.g., `strokeWidth={2}`) and size scales (`16`, `20`, `24`, `28`).

---

## 9. Code Quality & Verification
- Verify code with `eslint` and ensure zero syntax errors in `.js` files.
- Keep components modular, self-contained, and exported cleanly as default or named exports.
