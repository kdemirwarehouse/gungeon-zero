# Changelog

## 1.0.0

### Added

- Dash with short invulnerability, and a radial bullet attack for the boss.
- Pause (also when the tab loses focus), mute and a persistent high score.
- Synthesised sound effects, touch controls and scaling to any screen size.
- Unit and end-to-end tests, linting, CI and GitHub Pages deployment.
- Scripted trailer recorder.
- Dependabot updates for npm packages and GitHub Actions.

### Changed

- Moved from global scripts and a CDN to ES modules built with Vite.

### Fixed

- Kills were scored once more for every level restart (double points on level 2).
- Enemies were updated twice per frame and dead enemies were never destroyed.
- Knockback was overwritten by movement input on the next frame.
- Enemies standing on the player could not be hit.
- The death slow-motion timer slowed itself down and lasted five times too long.
- Keys held during a fight could skip the game over screen instantly.
