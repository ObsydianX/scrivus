# Security follow-up

## Findings and fixes

1. **Review session paths — confirmed gap.** `src/App.tsx` joined the package's unchecked `reviewId` into `review-sessions`. `src/reviewSafety.ts` now validates IDs (1–100 ASCII letters/digits/hyphens/underscores) and checks that the resolved session path is a direct child before `mkdir`. Review and comments loaders validate manifest IDs before returning. Scene file identifiers are also validated before path use. Invalid packages never reach the application's session-creation loop.
2. **Binder IDs — existing protection confirmed, separate import gap tightened.** `allocateNextBinderNodeId` in `src/App.tsx` advances beyond the highest current tree ID. `loadProjectAndRemember` restores that counter from saved/highest IDs; `src/storage.ts` preserves the maximum when saving. These prevent normal app-created collisions. They do not repair IDs already in a manually authored/imported review: the old `buildReviewTree` hardcoded Manuscript 1 and Notes 2. `src/reviewTree.ts` now allocates all review folder IDs above the scene IDs; review manuscript metadata uses that actual root ID. Duplicate, nonpositive, fractional, unsafe-range scene IDs and duplicate scene file identifiers are rejected. Scenes 1 and 2 remain unchanged as scene IDs and resolve to documents.
3. **Import messages.** `src/packageErrors.ts` classifies unsafe paths, excessive sizes and invalid content. World, review and comments import handlers use the requested plain-language error copy. `AppMessageModal` renders technical details once in a collapsed Show details section. Errors use error-dialog styling; informational access renewal uses regular styling.
4. **Archive limits.** `src/archiveSafety.ts` now permits PNG/JPG/JPEG/GIF/WebP entries up to 200 MiB, other entries up to 32 MiB, and compressed/expanded totals up to 1 GiB, with 10,000 entries maximum. Declared-size preflight and bounded actual-inflation checks remain. Regression coverage includes a real compressed 40 MiB map.
5. **Folder renewal.** `src/App.tsx` uses “Allow access to <project name>”, the requested explanation, one collapsed technical detail, and a primary Choose folder action. Source-access failures during initial read or safety backup use this flow. `renew_project_access` in `src-tauri/src/lib.rs` opens the picker at the project, canonicalizes the choice and expected folder, refuses a mismatch without granting access, and grants recursive filesystem and asset scopes only after equality. The regular JS folder picker was unsuitable here because it grants selected paths before frontend validation. Existing custom-backup-destination renewal remains separate. A mismatched choice keeps the original project and offers another attempt.
6. **Trust cleanup.** The previous pass already removed bypassing, the checkbox and Preferences list. App settings loading now deletes the legacy `trustedExternalDomains` field while preserving other settings. HTTP/HTTPS/mailto always use the shared confirmation.
7. **Keyword tests.** The existing longest-match logic was retained. Tests instantiate the real LoreLinkExtension and verify full-phrase comma/case matching, stopping at a period, no Adamant match, and excluding the trailing comma in Adam,.

## Validation

Run `npm run check:security`, `cargo test --manifest-path src-tauri/Cargo.toml --lib`, and `npm run build`.

Regression fixtures cover the unsafe review IDs `../x`, `..\x`, `a/b`, `C:x`, `x.` and empty, review/comments import rejection, direct-child path checks, folder/scene ID uniqueness, error-message wording, raised image allowance and actual keyword decoration ranges. `scripts/fixtures/security/unsafe-review-id.scrivusreview` reproduces the reported session-folder escape input. No package loader writes to disk; validation returns or throws before the app's mkdir/write sequence.

The native access picker, recursive persisted grants and actual safety-backup/Lore/Atlas behavior still need rebuilt-app GUI testing. The supplied brief was reviewed; its external manual test kit was not attached, so tests 4/4a/4b/5 from that kit were not rerun here. Equivalent automated fixtures were used. The native picker does not promise new access for a mismatched folder; it validates before calling scope-grant APIs.

## World-package Atlas dimension follow-up

World package loading now uses `src/atlasImageChecks.ts`, shared with direct Atlas imports. After archive preflight and bounded inflation, it reads each included Atlas image asset, decodes its actual dimensions, rejects either side above 8,192 pixels, and replaces untrusted saved dimensions with the measured values. Maps above 50 megapixels appear in a warning on the World import screen, with an Import anyway button when Atlas is selected. Validation happens before project asset writes. Existing archive byte/count/path limits remain unchanged.

Tests cover asset bytes rather than saved metadata, both 8,193-pixel rejection directions, the exact 8,192-pixel boundary, exactly/above 50 megapixels, and rejection of unsafe/oversized archives before the image decoder is called. Image decoding is stubbed for the dimension-boundary unit cases; the shared browser decoder and warning presentation still need the normal app check with real map files.

## User acceptance testing

The user subsequently reported that all security testing passed, confirmed the Canvas/Lore wheel console warnings were gone, and confirmed the World-package Atlas checks passed in the app. The automated tests above were run by the agent; native GUI/manual-package testing was performed by the user. About Markdown rendering and stable panel sizing remain deferred.
