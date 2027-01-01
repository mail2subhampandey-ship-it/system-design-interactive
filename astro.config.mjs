import {defineConfig} from 'astro/config';
import {satteri} from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
const base=process.env.SITE_BASE??'/system-design-interactive';
export default defineConfig({
  site:'https://mail2subhampandey-ship-it.github.io',
  base,
  trailingSlash:'always',
  redirects:{'/':`${base.replace(/\/$/,'')}/cache/`},
  // Keep the original punctuation: no automatic curly quotes or dashes
  markdown:{processor:satteri({features:{smartPunctuation:false}})},
  integrations:[starlight({
    title:'The System Design Primer',
    customCss:['./src/styles/theme.css'],
    markdown:{headingLinks:false},
    tableOfContents:{minHeadingLevel:2,maxHeadingLevel:4},
    components:{Sidebar:'./src/components/Sidebar.astro',Footer:'./src/components/Footer.astro'},
    head:[{tag:'link',attrs:{rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700&family=Inter:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono&display=swap'}}]
  })]
});
