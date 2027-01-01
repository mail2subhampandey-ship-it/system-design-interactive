import {readFileSync} from 'node:fs';
import {defineConfig} from 'astro/config';
import {satteri} from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
const {order}=JSON.parse(readFileSync(new URL('./src/data/index.json',import.meta.url),'utf8'));
export default defineConfig({
  site:'https://mail2subhampandey-ship-it.github.io',
  base:'/system-design-interactive',
  trailingSlash:'always',
  // Keep the original punctuation: no automatic curly quotes or dashes
  markdown:{processor:satteri({features:{smartPunctuation:false}})},
  integrations:[starlight({
    title:'The System Design Primer',
    customCss:['./src/styles/theme.css'],
    markdown:{headingLinks:false},
    tableOfContents:{minHeadingLevel:2,maxHeadingLevel:4},
    // Sets the order of the previous and next links. Sidebar.astro draws the menu.
    sidebar:order.map(p=>({label:p.label,slug:p.slug})),
    components:{Sidebar:'./src/components/Sidebar.astro',Footer:'./src/components/Footer.astro',PageTitle:'./src/components/PageTitle.astro'},
    head:[{tag:'link',attrs:{rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700&family=Inter:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono&display=swap'}}]
  })]
});
