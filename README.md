# The System Design Primer, as web pages

The full guide from [The System Design Primer](https://github.com/donnemartin/system-design-primer), with its original text, order and code, built with [Astro Starlight](https://starlight.astro.build). Diagrams that are hard to read are being redrawn with the same content.

## Run it

Needs Node 22.23.4 or later.

```bash
npm install
npm run dev
```

## Update the content

Pages are copied from the original README by a script, never retyped:

```bash
npm run extract -- path/to/system-design-primer
npm run build
```

Don't edit `src/content/docs`, `src/data` or `public/images` by hand: the script writes them. Our own notes pages are written in `notes/`. The pages under "More topics" are in `more/`: our own explanations with links to the official documents, and the Kafka pages, which are copied from Kafka's openly licensed documentation with the source and license at the top of each page. Redrawn diagrams live in `scripts/diagrams.mjs`.

## Credit and license

[The System Design Primer](https://github.com/donnemartin/system-design-primer) is by Donne Martin, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The text is unchanged, some diagrams are redrawn with the same content, and the page layout is new. Diagram sources are linked below each diagram where the original gives one. Not endorsed by the author.

The "Event streaming" pages are from the [Apache Kafka](https://kafka.apache.org) documentation, © The Apache Software Foundation, under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0).

Everything else in this project is also licensed under CC BY 4.0. See [LICENSE.txt](LICENSE.txt).
