# Third-party software

**No third-party code ships to players.** The game is one file, `index.html`. It includes no library, loads nothing from the network, and its visual effects use only the browser's own `requestAnimationFrame` and Web Animations API. A test enforces this: it fails if a second script, an external script, or an animation library appears.

## Development dependencies (used only to run the tests)

- `jsdom`, MIT: runs the game in tests.
- `axe-core`, MPL-2.0: automated accessibility checks in tests.

## Note

An earlier prototype used the GSAP animation library. It was removed because everything it did can be done with the browser's built-in tools, and that avoided about 31 KB of extra download and a third-party licence.
