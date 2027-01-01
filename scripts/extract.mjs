// Copies every section of the original README into its own page, without changing the wording.
// Diagrams listed in diagrams.mjs are replaced by their redrawn versions; the rest are copied.
// Usage: npm run extract -- <path to system-design-primer>
import {readFileSync,writeFileSync,copyFileSync,mkdirSync,rmSync,statSync} from 'node:fs';
import {marked} from 'marked';
import Slugger from 'github-slugger';
import {redraw} from './diagrams.mjs';
const src=process.argv[2],REPO='https://github.com/donnemartin/system-design-primer';
if(!src)throw new Error('Give the path to a clone of system-design-primer');
const BASE='/system-design-interactive'; // same as base in astro.config.mjs
// Interview solutions that have their own page: folder in the original -> page address
const SOLUTIONS={pastebin:'design-pastebin'};
const QUESTIONS='system-design-interview-questions-with-solutions';
const INDEX='index-of-system-design-topics';
const tokens=marked.lexer(readFileSync(src+'/README.md','utf8'));
const text=t=>t.text.replace(/\[([^\]]*)\]\([^)]*\)/g,'$1');

// The home page holds everything up to and including "Motivation". After that, one page per ## heading.
const pages=[{slug:'index',body:[]}];
for(const t of tokens){
  if(t.type==='heading'&&t.depth===1){pages[0].title=text(t);continue}
  if(t.type==='heading'&&t.depth===2&&text(t)!=='Motivation')pages.push({title:text(t),slug:null,body:[]});
  else pages.at(-1).body.push(t);
}
// GitHub numbers repeated headings across the whole README; a page numbers only its own
const whole=new Slugger(),where={};
for(const t of tokens)if(t.type==='heading')t.id=whole.slug(text(t));
for(const p of pages){
  p.slug??=new Slugger().slug(p.title);where[p.slug]={page:p.slug,id:''};
  const own=new Slugger();
  for(const t of p.body)if(t.type==='heading')where[t.id]={page:p.slug,id:own.slug(text(t))};
}
// Solutions follow the page that lists the questions
const solved=Object.entries(SOLUTIONS).map(([dir,slug])=>{
  const body=marked.lexer(readFileSync(`${src}/solutions/system_design/${dir}/README.md`,'utf8'));
  return{title:text(body.find(t=>t.type==='heading'&&t.depth===1)),slug,body:body.filter(t=>!(t.type==='heading'&&t.depth===1)),solution:true};
});
pages.splice(pages.findIndex(p=>p.slug===QUESTIONS)+1,0,...solved);
const path=(to,from)=>from==='index'?(to==='index'?'./':`${to}/`):to==='index'?'../':`../${to}/`;
const missing=new Set();
const anchor=(id,from)=>{
  const w=where[id];if(!w){missing.add(id);return`${REPO}#${id}`}
  return w.page===from&&w.id?`#${w.id}`:path(w.page,from)+(w.id?`#${w.id}`:'');
};
const file=(f,from)=>{const s=SOLUTIONS[f.match(/^solutions\/system_design\/(\w+)\/README\.md$/)?.[1]];return s?path(s,from):`${REPO}/${statSync(`${src}/${f}`).isDirectory()?'tree':'blob'}/master/${f}`};
for(const d of ['src/content/docs','public/images','src/data']){rmSync(d,{recursive:true,force:true});mkdirSync(d,{recursive:true})}
for(const p of pages){
  const up=p.slug==='index'?'':'../';
  const image=f=>{copyFileSync(`${src}/images/${f}`,`public/images/${f}`);return f};
  // Solutions load images from imgur and link back to the guide on GitHub
  const local=x=>!p.solution?x:x
    .replace(/\]\(http:\/\/i\.imgur\.com\/([^)]+)\)/g,'](images/$1)')
    .replace(/href=(https?:[^\s">]+)/g,'href="$1"')
    .replace(/https:\/\/github\.com\/donnemartin\/system-design-primer#([\w-]+)/g,(m,i)=>anchor(i,p.slug));
  const body=p.body.map(x=>x.type==='code'?x.raw:local(x.raw)
    .replace(/\]\(#([^)\s]+)\)/g,(m,i)=>`](${anchor(i,p.slug)})`)
    .replace(/href="?#([^"\s>]+)"?/g,(m,i)=>`href="${anchor(i,p.slug)}"`)
    .replace(/href=(https?:[^\s">]+)/g,'href="$1"') // bare href values confuse the Markdown processor
    .replace(/:\+1:/g,'👍') // as GitHub shows it
    .replace(/<img src="images\/([^"]+)">|!\[[^\]]*\]\(images\/([^)\s]+)\)/g,(m,a,b)=>redraw(a??b,i=>anchor(i,p.slug))??m)
    .replace(/src="images\/([^"]+)"/g,(m,f)=>`src="${up}images/${image(f)}" alt="Diagram or illustration"`)
    .replace(/\]\(images\/([^)\s]+)\)/g,(m,f)=>`](${BASE}/images/${image(f)})`)
    .replace(/\]\((?!https?:|#|\.\.?\/|images\/|mailto:)([^)\s]+\.(?:md|ipynb|py))\)/g,(m,f)=>`](${file(f,p.slug)})`)
    .replace(/\]\(\.\.\/(\w+\/README\.md)\)/g,(m,f)=>p.solution?`](${file('solutions/system_design/'+f,p.slug)})`:m)).join('');
  writeFileSync(`src/content/docs/${p.slug}.md`,`---\ntitle: ${JSON.stringify(p.title)}\n---\n\n${body.trim()}\n`);
}
const tree=l=>l.items.map(i=>{
  const a=i.tokens.find(x=>x.type==='text').tokens.find(x=>x.type==='link'),sub=i.tokens.find(x=>x.type==='list'),w=where[a.href.slice(1)];
  if(!w)throw new Error('Index entry with no section: '+a.href);
  return{label:a.text,...w,items:sub?tree(sub):[]};
});
const at=pages.findIndex(p=>p.slug===INDEX),topics=tree(pages[at].body.find(t=>t.type==='list')),inIndex=new Set(topics.map(t=>t.page));
writeFileSync('src/data/index.json',JSON.stringify({
  title:pages[at].title,
  order:pages.map(p=>({label:p.title,slug:p.slug})),
  guide:pages.filter(p=>!p.solution&&!inIndex.has(p.slug)).map(p=>({label:p.title,page:p.slug,id:'',items:p.slug===QUESTIONS?solved.map(s=>({label:s.title,page:s.slug,id:'',items:[]})):[]})),
  items:topics
},null,1)+'\n');
console.log(`${pages.length} pages. Anchors the original links to but does not define: ${[...missing].join(', ')||'none'}`);
