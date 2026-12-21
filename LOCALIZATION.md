# Localization

English is the default and only enabled locale. The initial catalog is
`src/localization/en.ts`; `src/localization/index.ts` provides `t` for strings and
`richText` for messages with React placeholders. Message keys are checked by
TypeScript. Missing placeholder values and missing/invalid plural counts throw
descriptive errors; callers must supply all values required by their message.

Coverage now includes dialog/popup JSX in App.tsx, confirmation/recovery/about/
backup dialogs, Compile, Project Settings (including its variables panel),
Preferences, Styles, New Project, Lore template/entry editors, and the shared
tab/Binder/spellcheck/editor context menus. This includes their local display-only
option labels, tooltips, placeholders, and accessibility text. It does not migrate
the rest of the workspaces, App's main navigation, native/Rust messages, or the
dynamic error/status messages produced by unrelated application services. Shared
controls supplied by other modules remain a separate localization boundary.
There is no language selector or browser-language detection in this pass.

Additional dialog coverage includes Draft Comparison, Word Cloud (including
loading/failure/empty states, occurrences and hidden-word controls), Lore Presence,
and Atlas import/replace/delete dialogs. Atlas workspace controls and context
menus remain outside this dialog-only pass. Mention/scene quantities and unmentioned
entry summaries use complete plural messages. Singular occurrence and mention
tooltips now use “occurrence” and “mention” rather than the previous unconditional
plural. Numeric formatting retains existing behavior until locale formatting is
addressed separately.

`npm run check:remaining-dialogs` renders the real components with isolated sample
data in dark, Soft Paper and high-contrast dark themes. It checks draft comparison
states and swap callbacks, Word Cloud loading/failure/empty/hidden/occurrence/
restore states, Lore Presence emptiness/counts, and Atlas import/warning/replace/
dimension-mismatch/delete/busy states and callback routing. It uses bundled map
imagery and mock image-path IPC; no project data is opened or changed and no
screenshots are captured.

Use complete messages with stable semantic keys. Named placeholders allow
translators to reorder values; never concatenate sentence fragments. A plural
message currently contains English `one` and `other` variants and is selected by
Intl.PluralRules('en'). Additional locales will need their own catalogs, plural
categories, locale selection/fallback, and formatting rules before enabling them.

Use `t('dialogs.bulkRename.confirm', { count })` for plural strings. For emphasized
user text, pass a keyed React element as a named `richText` value. Catalog strings
contain no HTML and are never rendered with dangerouslySetInnerHTML. Interpolation
is single-pass: braces in substituted project/entry names remain literal.
Project content, manuscript text, user-entered names, and persisted identifiers
must not be translated. Only their surrounding UI messages belong in the catalog.

`npm run check:localization` verifies default English, plural selection, missing
parameters, literal user content, and rich-text HTML escaping. Build checks all
message keys. English wording is retained except correcting “1 items” to “1 item”.

Rich messages retain inline icons and emphasis as React placeholders, without new
DOM wrappers. The helper supplies stable keys for element placeholders. Formatting
presets and theme choices retain their stored IDs/values; only display labels are
localized. Font family names, user-defined field/category names, spellcheck
suggestions, file paths, and authored preview content are not treated as IDs to
translate or rewritten in project data.

`npm run check:dialog-cleanup` compares 23 Project/Lore/menu fixture states against
the committed components at 2b3a1b8 across three themes (69 comparisons), including
disabled/hovered destructive actions, preview indentation, the Lore Add menu, and
empty-name Save styling. It checks English text, accessibility attributes,
geometry, and visual styles without project I/O or screenshots. The existing
57-case `check:dialog-styles` covers confirmation and Compile dialogs separately.
That check keeps computed styles exact and permits up to 1/32px of glyph rounding
only on the trash dialog's emphasized localized count; observed differences are
recorded in its report. All other geometry comparisons remain exact.
