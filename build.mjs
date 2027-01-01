// Builds index.html from the original README without changing its text.
// Usage: npm i marked@15 github-slugger@2 && node build.mjs <path to system-design-primer>
import {readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs';
import {Marked} from 'marked';
import Slugger from 'github-slugger';
const src=process.argv[2],REPO='https://github.com/donnemartin/system-design-primer';
const TOPIC='cache';
const md=new Marked({gfm:true});
const tokens=md.lexer(readFileSync(src+'/README.md','utf8'));
const slugger=new Slugger(),plain=t=>t.replace(/<[^>]+>/g,'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1');
for(const t of tokens)if(t.type==='heading')t.id=slugger.slug(plain(t.text));
// A topic runs from its heading to the next heading of the same level
const cut=id=>{const a=tokens.findIndex(t=>t.id===id),b=tokens.findIndex((t,i)=>i>a&&t.type==='heading'&&t.depth<=tokens[a].depth);return Object.assign(tokens.slice(a,b),{links:tokens.links})};
const topic=cut(TOPIC),ids=new Set(topic.map(t=>t.id).filter(Boolean));
md.use({renderer:{heading(t){return`<h${t.depth} id="${t.id}">${this.parser.parseInline(t.tokens)}</h${t.depth}>\n`}}});
const links=h=>h.replace(/href="?#([^">\s]+)"?/g,(m,i)=>ids.has(i)?`href="#${i}"`:`href="${REPO}#${i}"`);
const index=cut('index-of-system-design-topics'),list=index.find(t=>t.type==='list');
const nav=links(md.parser(Object.assign([list],{links:tokens.links})));
mkdirSync('images',{recursive:true});
const body=links(md.parser(topic)).replace(/<pre>/g,'<pre tabindex="0">').replace(/src="(images\/[^"]+)"/g,(m,f)=>{copyFileSync(`${src}/${f}`,f);return m+' alt="Diagram; see its source link below"'});
writeFileSync('index.html',readFileSync('template.html','utf8').replace('<!--INDEX-->',()=>nav).replace('<!--TITLE-->',()=>index[0].text).replace('<!--TOPIC-->',()=>body));
