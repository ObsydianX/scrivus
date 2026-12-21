# Localization

App-owned English UI text is extracted into `src/localization/en.ts`. English is
the default and only enabled locale. There is no language selector or automatic
browser-language selection until additional translations are supplied.

## Coverage

The catalog covers navigation, welcome/update notices, command-palette details,
floating workspace titles, shared controls, Binder, Inspector, writing/revision
controls and status bars, Search/Replace, Outline, Lore browsing/hierarchy/editors,
Canvas and Atlas tools/properties/menus, and all application dialogs. Generated
save/backup/import/export/review/search feedback, app-owned errors, accessibility
labels, tooltips, editor decorations, and variable-completion labels are included.
Native file-picker titles/filter names are supplied through the same catalog.
Theme grouping and all workspace IDs remain independent of translated labels.

Rust contains no custom user-facing UI messages: its remaining panic string is a
startup diagnostic. Native OS/plugin controls and external error details remain
owned by those providers; Scrivus's surrounding messages are localized.

The following are intentionally content or technical data, not UI translations:

- Existing manuscript text, entry/category names, notes, custom field labels,
  keywords, file paths, and other user-authored values.
- Bundled sample projects, initial authored defaults such as First Draft/Scene 1,
  and migration fallbacks that become persisted project content. They retain their
  existing English values; loading a project never translates or renames it.
- Workspace/status/schema IDs, numbering prefixes used by existing project data,
  shortcuts, CSS/icon identifiers, font family names, file extensions and formats.
- Document output conventions and styles (including Shunn wording and EPUB
  markup), which follow manuscript/export requirements rather than UI language.

## API and message authoring

`src/localization/index.ts` provides `t` for strings and `richText` for React
placeholders. Message keys are checked by TypeScript. Use stable semantic keys,
complete messages, and named placeholders; do not concatenate sentence fragments.
User values are interpolated once and are never interpreted as catalog keys or
HTML. Rich placeholders retain their existing DOM elements, handlers and refs;
the helper assigns element keys without adding wrappers.

`{name}` denotes a placeholder. Double braces such as `{{Variable}}` remain literal
so expression examples can be displayed without being interpolated. Missing
parameters and missing/nonfinite plural counts throw descriptive developer errors.
Plural messages support Intl's zero/one/two/few/many/other categories with an
`other` fallback. English currently uses one/other.

`formatNumber`, `formatDate`, `formatTime`, and `formatDateTime` centralize UI
formatting using the English default locale and the existing local time zone.
Pass explicit options where required. Dates/IDs serialized to project files and
explicit document-format conventions are not changed by these UI formatters.

Adding another language requires its translated catalog, a locale selection and
fallback policy, matching key/placeholder checks, and layout/accessibility testing
for its text length and direction. It does not require re-extracting app text.

## Verification

- `npm run build`: checks TypeScript and production assets.
- `npm run check:localization`: exercises the catalog, interpolation, HTML escaping,
  literal user braces, English formatting, and plural selection/fallback, including
  additional plural categories using sample rules.
- `npm run check:localization-coverage`: scans all 82 source files for raw visible
  JSX/display attributes and known message/error sinks, validates literal message
  keys and required placeholders, and rejects localization in machine attributes
  such as IDs, stored values, roles, and class names. Typed dynamic key maps are
  checked by the build and catalog tests. This is a regression guard for those
  syntactic boundaries, not a general proof about arbitrary runtime data flow.
- `npm run check:workspace-localization`: compares 14 real Binder/Inspector/editor/
  Search/Replace/revision states against `15dc8cb` in three themes (42 comparisons),
  plus callback routing. Text, attributes, DOM structure and styles must match;
  text-node rounding is bounded at 0.1 CSS pixel (maximum observed: 0.0625px).
- `check:navigation`, `check:dialog-cleanup`, `check:dialog-styles`, and
  `check:remaining-dialogs` cover navigation, dialogs, accessibility, keyboard
  behavior, disabled/hover states, plural labels, and callbacks. The confirmation
  check permits up to 1/32px rounding only on its emphasized localized trash count;
  all its other geometry and styles remain exact.
- Existing Lore/Outline/property/layer checks and the 100-case theme/scaling matrix
  guard the completed panel refactor while text moves into the catalog.

The fixtures use isolated browsers and sample data. They do not open or edit user
projects. Existing checks may save diagnostic images internally; no new visual
review screenshots are required by the localization workflow.
