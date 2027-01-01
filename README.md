# System design, interactive

Interactive lessons adapted from [The System Design Primer](https://github.com/donnemartin/system-design-primer). This is a prototype with one topic so far: **Cache**.

- **Simulator:** send reads and writes through cache-aside, write-through, write-behind and refresh-ahead, and see stale reads and lost writes happen.
- **Reading page:** a comparison of the strategies, code samples and common cache failures.
- **Flashcards:** cards you know come back after 1, 3, 7, then 16 days. Progress stays in your browser.

Timings in the simulator are illustrative, not benchmarks.

## Run it

Open `index.html` in a browser. There is no build step or server. Fonts load from Google Fonts, with system fonts as a fallback.

## Credit and license

Adapted from [The System Design Primer](https://github.com/donnemartin/system-design-primer) by Donne Martin, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: text rewritten and reorganised, code samples revised, diagrams replaced with a simulator, and new material and flashcards added. This is an independent adaptation, not endorsed by the original author.

This adaptation is also licensed under CC BY 4.0. See [LICENSE.txt](LICENSE.txt).
