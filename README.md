# The System Design Primer, as web pages

The original text, order, code and diagrams of [The System Design Primer](https://github.com/donnemartin/system-design-primer), built with [Astro Starlight](https://starlight.astro.build). One topic so far: **Cache**.

## Run it

Needs Node 22.23.4 or later.

```bash
npm install
npm run dev
```

## Add a topic

Text is copied from the original README by a script, never retyped. Add the topic's anchor to `TOPICS` in `scripts/extract.mjs`, then run:

```bash
npm run extract -- path/to/system-design-primer
npm run build
```

Don't edit `src/content/docs`, `src/data` or `public/images` by hand: the script writes them.

## Credit and license

[The System Design Primer](https://github.com/donnemartin/system-design-primer) is by Donne Martin, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Text and diagrams are unchanged; the page layout is new. Diagram sources are linked below each diagram. Not endorsed by the author.

This project is also licensed under CC BY 4.0. See [LICENSE.txt](LICENSE.txt).
