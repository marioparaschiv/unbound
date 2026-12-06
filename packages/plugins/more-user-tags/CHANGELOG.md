# Changelog

## [1.4.4] - 2026-12-06

### Fixed

- On iOS, gradient tags update during tag layout instead of intercepting text and background-color changes across Discord, reducing UI stalls.

## [1.4.3] - 2026-11-28

### Fixed

- Gradient tags follow their label with one hook per property instead of five per tag. Before, a long chat filled the app's 256 native hooks, so other plugins failed to hook, and could freeze Discord.

## [1.4.2] - 2026-11-24

### Fixed

- The store page shows the plugin's screenshots, which 1.4.1 published without. The plugin works the same as before.

## [1.4.1] - 2026-11-24

### Changed

- The store page shows screenshots of the plugin instead of a banner. The plugin works the same as before.

## [1.4.0] - 2026-11-21

### Added

- A **Chat Mod** tag for members who can time people out, as on desktop.

## [1.3.10] - 2026-11-17

### Fixed

- No longer logs an error for work cut short while the plugin is stopping.

## [1.3.9] - 2026-11-16

### Fixed

- On iOS, tags no longer show a block of another tag's color beside them. Gradients left behind in a reused tag are removed, and each gradient now moves, hides and fades with its tag.

## [1.3.8] - 2026-11-14

### Fixed

- Opening a channel no longer stalls: tag colours only follow labels inside a tag, and detached tags are swept at most twice a second instead of on every layout.

## [1.3.7] - 2026-11-14

### Fixed

- On iOS, tags are coloured again: 1.3.6 threw on every tag update because a new helper was defined after the code that calls it.

## [1.3.6] - 2026-11-14

### Fixed

- On iOS, a tag colour no longer stays behind after Discord hides or moves the tag, where it could show through another pill such as PronounDB's.

## [1.3.5] - 2026-11-11

### Changed

- Needs Unbound 3.0.0 or newer. The plugin was reorganised for it and works the same as before.

## [1.3.4] - 2026-11-04

### Changed

- The tag names and the settings can now be translated. Your choices carry over.

## [1.3.3] - 2026-11-03

### Changed

- Publish the plugin's native capabilities in the current manifest format, so Unbound keeps granting them. The plugin works the same as before.

## [1.3.2] - 2026-11-03

### Changed

- Remove the opening line from the plugin's page on unbound.rip. The plugin works the same as before.

## [1.3.1] - 2026-11-03

### Changed

- Rewrite the plugin's page on unbound.rip in a shorter style. The plugin works the same as before.

## [1.3.0]

### Changed

- Tag gradients appear at once on iOS and Android: tags seen before their colors were known are painted the moment the colors arrive, and the colors are remembered across launches.

## [1.2.1]

### Fixed

- Scrolling no longer stalls the JavaScript thread: colors are sent to the UI thread only when they actually change.

## [1.2.0]

### Changed

- On Android, tag gradients are painted on the UI thread right after Discord binds each tag, so a tag is never drawn with its flat color first.

## [1.1.1]

### Fixed

- Code that runs on the UI thread no longer fails on type checks and destructuring, which left some views unpainted.

## [1.1.0]

### Changed

- On iOS, tag gradients are painted on the UI thread in the same pass that sets the tag's text or color, so a tag is never drawn flat first.

## [1.0.4]

### Fixed

- The plugin starts again when installed from the store: its published manifest now lists the native features it uses.

## [1.0.3]

### Fixed

- Painting tag gradients on iOS reuses colors instead of creating them again for every label.

## [1.0.2]

### Fixed

- Scrolling the chat on iOS no longer stalls: labels whose text matches no tag are skipped without reading them back from the main thread, and a reused cell's tag labels are found with one native search instead of a walk of every view.

## [1.0.1]

### Changed

- Add a description and a changelog to the plugin's page on unbound.rip. The plugin works the same as in 1.0.0.

## [1.0.0] - 2026-10-25

### Added

- Initial release.
- Draw gradient role colors behind tags on Android.
