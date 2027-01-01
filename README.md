# The System Design Primer, as web pages

The original text, order, code and diagrams of [The System Design Primer](https://github.com/donnemartin/system-design-primer), in a page layout that is easier to read. One topic so far: **Cache**.

## Build

`index.html` is generated from the original README, so its text is never retyped. Change the layout in `template.html`, then run:

```bash
npm i marked@15 github-slugger@2
node build.mjs path/to/system-design-primer
```

## Credit and license

[The System Design Primer](https://github.com/donnemartin/system-design-primer) is by Donne Martin, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Text and diagrams are unchanged; the page layout is new. Diagram sources are linked below each diagram. Not endorsed by the author.

This project is also licensed under CC BY 4.0. See [LICENSE.txt](LICENSE.txt).
