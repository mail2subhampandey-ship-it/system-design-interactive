// Copies every section of the original README into its own page, without changing the wording.
// Diagrams listed in diagrams.mjs are replaced by their redrawn versions; the rest are copied.
// Usage: npm run extract -- <path to system-design-primer>
import {readdirSync,readFileSync,writeFileSync,copyFileSync,mkdirSync,rmSync,statSync} from 'node:fs';
import {marked} from 'marked';
import Slugger from 'github-slugger';
import {redraw,sketch} from './diagrams.mjs';
const src=process.argv[2],REPO='https://github.com/donnemartin/system-design-primer';
if(!src)throw new Error('Give the path to a clone of system-design-primer');
const BASE='/system-design-interactive'; // same as base in astro.config.mjs
const QUESTIONS='system-design-interview-questions-with-solutions',OBJECTS='object-oriented-design-interview-questions-with-solutions';
// Other files of the original that have their own page here: [file, page address, page it sits under]
const sd=(dir,slug)=>[`solutions/system_design/${dir}/README.md`,slug,QUESTIONS],oo=(f,slug)=>[`solutions/object_oriented_design/${f}.ipynb`,slug,OBJECTS];
const FILES=[sd('pastebin','design-pastebin'),sd('twitter','design-twitter'),sd('web_crawler','design-web-crawler'),sd('mint','design-mint'),sd('social_graph','design-social-graph'),sd('query_cache','design-query-cache'),sd('sales_rank','design-sales-rank'),sd('scaling_aws','design-scaling-aws'),
 oo('hash_table/hash_map','design-hash-map'),oo('lru_cache/lru_cache','design-lru-cache'),oo('call_center/call_center','design-call-center'),oo('deck_of_cards/deck_of_cards','design-deck-of-cards'),oo('parking_lot/parking_lot','design-parking-lot'),oo('online_chat/online_chat','design-online-chat'),
 ['CONTRIBUTING.md','contributing-guide','contributing'],['TRANSLATIONS.md','translations','contributing']];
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
// A notebook becomes its text and code, in order
const notebook=f=>JSON.parse(readFileSync(f,'utf8')).cells.map(c=>c.cell_type==='code'?'```python\n'+c.source.join('')+'\n```':c.source.join('')).join('\n\n');
const solved=FILES.map(([f,slug,parent])=>{
  const body=marked.lexer(f.endsWith('.ipynb')?notebook(`${src}/${f}`):readFileSync(`${src}/${f}`,'utf8')),h=body.find(t=>t.type==='heading'&&t.depth===1);
  return{title:text(h),slug,parent,dir:f.split('/').slice(0,-1).join('/'),body:body.filter(t=>t!==h),solution:true};
});
for(const p of solved)where[p.slug]??={page:p.slug,id:''};
for(const parent of new Set(solved.map(p=>p.parent)))pages.splice(pages.findIndex(p=>p.slug===parent)+1,0,...solved.filter(p=>p.parent===parent));
// Our own notes (notes/*.md) become sub-pages. They are linked from, but not mixed into, the original text.
const full=id=>{const w=where[id];if(!w)throw new Error('Notes link to a missing section: '+id);return`${BASE}/${w.page==='index'?'':w.page+'/'}${w.id?'#'+w.id:''}`};
// Openly licensed resources the original links to (deep/*.md) are copied word for word, with credit, as sub-pages too.
const notes=['notes','deep'].flatMap(d=>readdirSync(d).sort().map(f=>[d,f])).map(([d,f])=>{
  const [,head,body]=readFileSync(`${d}/${f}`,'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const n=Object.fromEntries(head.split('\n').map(l=>{const i=l.indexOf(': ');return[l.slice(0,i),l.slice(i+2).replace(/^"|"$/g,'')]}));
  if(n.section){const p=pages.find(p=>p.slug===n.parent);n.under=p?.body.find(t=>t.type==='heading'&&text(t)===n.section)?.id}
  if(!where[n.under])throw new Error('Notes belong to a missing section: '+n.under);
  return{...n,body,deep:d==='deep',slug:`${n.parent}/${f.slice(0,-3)}`};
});
// Each original link our notes cover ("beside" in the notes) gets a button next to it, so readers can choose either one.
// The explanation of an exercise gets its button only in the list of exercises, not in the middle of other texts
const buttons=notes.flatMap(n=>n.beside.split(' ').map(b=>{const[url,at]=b.split('#');return{url,n,at:at?'#'+at:'',used:0}}));
const beside=(x,slug)=>{for(const b of buttons)if(!solved.some(s=>s.slug===b.n.parent&&s.parent!==slug))x=x.replaceAll(`](${b.url})`,m=>{b.used++;return`${m} <a class="extra" href="${BASE}/${b.n.slug}/${b.at}" aria-label="${b.n.button??'Read our notes'}: ${b.n.title.replace(/: notes$/,'')}">${b.n.button??'Read our notes'}</a>`});return x};
const path=(to,from)=>from==='index'?(to==='index'?'./':`${to}/`):to==='index'?'../':`../${to}/`;
const missing=new Set();
const anchor=(id,from)=>{
  const w=where[id];if(!w){missing.add(id);return`${REPO}#${id}`}
  return w.page===from&&w.id?`#${w.id}`:path(w.page,from)+(w.id?`#${w.id}`:'');
};
const file=(f,from)=>{const s=FILES.find(x=>x[0]===f)?.[1];return s?path(s,from):`${REPO}/${statSync(`${src}/${f}`).isDirectory()?'tree':'blob'}/master/${f}`};
for(const d of ['src/content/docs','public/images','src/data']){rmSync(d,{recursive:true,force:true});mkdirSync(d,{recursive:true})}
// Our Java versions of the code (java/<page>.md, in the same order) go in a tab in front of the original Python
const javaPages=readdirSync('java').map(f=>f.slice(0,-3));
for(const s of javaPages)if(!pages.some(p=>p.slug===s))throw new Error('Java for a missing page: '+s);
const tabs=(java,python,n)=>`<div class="langs">\n<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>\n\n${java}\n\n${python.trim()}\n\n</div>\n\n`;
for(const p of pages){
  const java=javaPages.includes(p.slug)?readFileSync(`java/${p.slug}.md`,'utf8').match(/```java\n[\s\S]*?\n```/g):null,python=p.body.filter(t=>t.type==='code'&&/^python/.test(t.lang??''));
  if(java&&java.length!==python.length)throw new Error(`${p.slug}: ${python.length} Python examples but ${java.length} in Java`);
  const up=p.slug==='index'?'':'../';
  const image=f=>{copyFileSync(`${src}/images/${f}`,`public/images/${f}`);return f};
  // Solutions load images from imgur and link back to the guide on GitHub
  const local=x=>!p.solution?x:x
    .replace(/\]\(http:\/\/i\.imgur\.com\/([^)]+)\)/g,'](images/$1)')
    .replace(/href=(https?:[^\s">]+)/g,'href="$1"')
    .replace(/https:\/\/github\.com\/donnemartin\/system-design-primer#([\w-]+)/g,(m,i)=>anchor(i,p.slug));
  const body=p.body.map(x=>x.type==='code'?(java&&python.includes(x)?tabs(java[python.indexOf(x)],x.raw):x.raw):beside(local(x.raw)
    .replace(/\]\(#([^)\s]+)\)/g,(m,i)=>`](${anchor(i,p.slug)})`)
    .replace(/href="?#([^"\s>]+)"?/g,(m,i)=>`href="${anchor(i,p.slug)}"`)
    .replace(/href=(https?:[^\s">]+)/g,'href="$1"') // bare href values confuse the Markdown processor
    .replace(/:\+1:/g,'👍') // as GitHub shows it
    .replace(/<img src="images\/([^"]+)">|!\[[^\]]*\]\(images\/([^)\s]+)\)/g,(m,a,b)=>redraw(a??b,i=>anchor(i,p.slug))??m)
    .replace(/src="images\/([^"]+)"/g,(m,f)=>`src="${up}images/${image(f)}" alt="Diagram or illustration"`)
    .replace(/\]\(images\/([^)\s]+)\)/g,(m,f)=>`](${BASE}/images/${image(f)})`)
    .replace(/\]\((?!https?:|#|\.\.?\/|images\/|mailto:)([^)\s]+\.(?:md|ipynb|py))\)/g,(m,f)=>`](${file(f,p.slug)})`)
    .replace(/\]\(\.\.\/(\w+\/README\.md)\)/g,(m,f)=>p.solution?`](${file('solutions/system_design/'+f,p.slug)})`:m),p.slug)).join('');
  writeFileSync(`src/content/docs/${p.slug}.md`,`---\ntitle: ${JSON.stringify(p.title)}\n---\n\n${body.trim()}\n`);
}
for(const b of buttons)if(!b.used)throw new Error('The guide has no such link: '+b.url);
for(const n of notes){
  const secs=t=>t.split(':').reduce((a,b)=>a*60+ +b,0);
  const body=n.body.replace(/\[t ([\d:]+)\]/g,(m,t)=>`[${t}](https://www.youtube.com/watch?v=${n.video}&t=${secs(t)}s)`)
    .replace(/\]\(guide:([\w-]+#)?([\w-]+)\)/g,(m,a,id)=>`](${full(id)})`)
    .replace(/\]\(notes:([\w-]+)(#[\w-]+)?\)/g,(m,f,id='')=>{const o=notes.find(x=>x.slug.endsWith('/'+f));if(!o)throw new Error('Notes link to missing notes: '+f);return`](${BASE}/${o.slug}/${id})`})
    .replace(/\{\{([\w-]+)\}\}/g,(m,d)=>sketch(d,full));
  const link=s=>JSON.stringify({link:`${BASE}/${s}/`,label:[...pages,...notes].find(p=>p.slug===s).title});
  mkdirSync(`src/content/docs/${n.parent}`,{recursive:true});
  writeFileSync(`src/content/docs/${n.slug}.md`,`---\ntitle: ${JSON.stringify(n.title)}\nprev: ${link(n.parent)}\nnext: ${link(n.next)}\n---\n${body}`);
}
// More topics the original doesn't cover (more/*.md). A page marked "own" explains the idea in our words and links to the official documents.
// The others are copied word for word from an openly licensed source.
// The file keeps the source's text untouched; only its license comment, its links and its picture are adapted here.
// A long source ("split") becomes one page per chapter, in the same order, under the page it belongs to ("under").
const MORE=['event-streaming','kafka-introduction','use-cases','quick-start','kafka-design','kafka-streams','write-a-streams-app','handling-failures','rate-limiting'];
// Links to parts of the Kafka documentation that have their own page here
const KAFKA=Object.entries({'/44/getting-started/introduction/':'kafka-introduction/','/intro':'kafka-introduction/','/documentation/#semantics':'message-delivery-semantics/','/documentation/#design':'motivation/','/documentation.html#compaction':'log-compaction/','/documentation/streams/':'kafka-streams/','/documentation/streams':'kafka-streams/','/44/streams/tutorial/':'write-a-streams-app/','/44/streams/tutorial':'write-a-streams-app/','/44/streams/':'kafka-streams/'});
// The Kafka website's own building blocks: a video gallery, a list of companies and language tabs (the first stays open)
const blocks=(t,n)=>t.replace(/\{\{< carousel-item title="([^"]+)"[^>]*>\}\}\s*\{\{% youtube "([\w-]+)" %\}\}\s*\{\{< \/carousel-item >\}\}/g,'- [$1](https://www.youtube.com/watch?v=$2)').replace(/\{\{< \/?carousel >\}\}\n/g,'')
  .replace('{{< about/kstreams-users >}}',()=>`<div class="users">\n\n${JSON.parse(readFileSync(`more/${n.users}`,'utf8')).map(u=>`- <a href="${u.link}">${u.name}</a>: ${u.description.replace(/<a href=? ?'([^']+)'[^>]*>/g,'<a href="$1">').replace(/(<br \/>)+/g,' ')}`).join('\n')}\n\n</div>`)
  .replace(/\{\{< tabpane >\}\}\n([\s\S]*?)\{\{< \/tabpane >\}\}/g,(m,x)=>[...x.matchAll(/\{\{% tab header="([^"]+)" %\}\}\n([\s\S]*?)\n\{\{% \/tab %\}\}/g)].map(([,h,c],i)=>i?`<details>\n<summary>${h}</summary>\n\n${c}\n\n</details>`:c).join('\n\n'));
// Code that is only indented gets a language, so it is coloured like the rest
const fence=t=>t.replace(/(?<=\n[ ]*\n)(?: {4}.*\n|[ ]*\n)* {4}\S.*(?:\n(?: {4}.*|[ ]*(?=\n)))*/g,c=>{const code=c.replace(/^ {4}/gm,'').replace(/^(?:[ ]*\n)+|\s+$/g,'');return`\`\`\`${code.startsWith('$ ')?'console':'java'}\n${code}\n\`\`\`\n`});
const more=MORE.flatMap(f=>{
  const [,head,raw]=readFileSync(`more/${f}.md`,'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/),n={read:[],figure:[]};
  for(const l of head.split('\n')){const i=l.indexOf(': '),k=l.slice(0,i),v=l.slice(i+2);if(k==='read'||k==='figure')n[k].push(v.split(k==='read'?' | ':' '));else n[k]=v}
  if(n.own){
    const slug=`more-topics/${f}`,body=raw.trim().replace(/\]\(guide:([\w-]+)\)/g,(m,id)=>`](${full(id)})`).replace(/\]\(more:([\w/-]+)\)/g,(m,o)=>{if(!MORE.includes(o.split('/').pop()))throw new Error('No such topic: '+o);return`](${BASE}/more-topics/${o}/)`}).replace(/\{\{([\w-]+)\}\}/g,(m,d)=>sketch(d,full));
    mkdirSync('src/content/docs/more-topics',{recursive:true});
    writeFileSync(`src/content/docs/${slug}.md`,`---\ntitle: ${JSON.stringify(n.title)}\n---\n\n${body}\n`);
    return[{...n,menu:n.menu??n.title,slug}];
  }
  let text=raw.replace(/<!--[\s\S]*?-->/,'').trim();
  for(const[img,name]of n.figure){const old=new RegExp(`!\\[\\]\\(${img.replace(/[.{}]/g,'\\$&')}\\) ?`);if(!old.test(text))throw new Error('No such picture in '+f);text=text.replace(old,()=>readFileSync(`more/figures/${name}.html`,'utf8').trim()+'\n\n')}
  text=blocks(text,n).replace(/^# .*\n/,'').replace(/^[\u00a0 ]*\u00a0[\u00a0 ]*$/gm,'');
  if(n.code)text=fence(text).replace(/^###/gm,'##');
  text=text.replaceAll('/{version}/',`/${n.versionPath}/`).replace(/\]\(\/(?!\/)/g,`](${n.site}/`)
    .replace(/\]\(https:\/\/kafka\.apache\.org([^)]*)\)/g,(m,u)=>{const own=KAFKA.find(([a])=>a===u||a+'#main-concepts-and-terminology'===u);return own?`](${BASE}/more-topics/event-streaming/${own[1]}${u.includes('#main')?'#main-concepts-and-terminology':''})`:m});
  if(/\{\{|!\[\]/.test(text))throw new Error('Something of the Kafka website is left in '+f);
  const parts=n.split?text.split(/^## /m).filter(x=>x.trim()).map(x=>{const[t,...rest]=x.split('\n');return{title:t.trim(),body:rest.join('\n').replace(/^###/gm,'##').trim()}}):[{title:n.title,body:text}];
  for(const[c]of n.read)if(c!=='*'&&!parts.some(p=>p.title===c))throw new Error(`No chapter "${c}" in ${f}`);
  return parts.map(({title,body})=>{
    const id=new Slugger().slug(title),slug=`more-topics/${n.under?n.under+'/':''}${n.split?id:f}`,source=n.split?`${n.source}#${id}`:n.source,original=n.split?`${n.original}: ${title}`:n.original;
    const read=n.read.filter(([c])=>c==='*'||c===title),pictures=(body.match(/<figure class="sketch">/g)??[]).length;
    mkdirSync(`src/content/docs/${slug.split('/').slice(0,-1).join('/')}`,{recursive:true});
    writeFileSync(`src/content/docs/${slug}.md`,`---\ntitle: ${JSON.stringify(title)}\n---\n\n<p class="source">Copied word for word from <a href="${source}">${original}</a> in the official ${n.author} ${n.version} documentation. © ${n.owner}, <a href="${n.licenseUrl}">${n.license}</a>.${n.note?`<br><strong>Our note:</strong> ${n.note}`:''}</p>\n\n${body}\n${read.length?`\n<section class="read-more">\n\n## Read more\n\n${read.length>1?'These articles are':'This article is'} free to read, and you don't need to log in.\n\n${read.map(([,u,t,a])=>`- [${t}](${u}) by ${a}`).join('\n')}\n\n</section>\n`:''}`);
    return{...n,title,menu:n.menu??title,original,source,slug,under:n.under&&`more-topics/${n.under}`,changes:`Text unchanged${pictures?`; the ${pictures>1?'pictures are':'picture is'} redrawn with the same content`:''}${n.users?'; company names replace their logos':''}.${n.note?' The note at the top is ours.':''}${read.length?' The "Read more" list is ours.':''}`};
  });
});
// Notes sit under their section in the menu, or under the whole topic when the index doesn't list that section
const indexed=new Set([...JSON.stringify(pages.find(p=>p.slug===INDEX).body.find(t=>t.type==='list')).matchAll(/"href":"#([^"]+)"/g)].map(m=>m[1]));
const tree=l=>l.items.map(i=>{
  const a=i.tokens.find(x=>x.type==='text').tokens.find(x=>x.type==='link'),sub=i.tokens.find(x=>x.type==='list'),w=where[a.href.slice(1)];
  if(!w)throw new Error('Index entry with no section: '+a.href);
  return{label:a.text,...w,items:[...notes.filter(n=>indexed.has(n.under)?n.under===a.href.slice(1):n.parent===w.page&&!w.id).map(n=>({label:n.menu,page:n.slug,id:'',items:[]})),...(sub?tree(sub):[])]};
});
const at=pages.findIndex(p=>p.slug===INDEX),topics=tree(pages[at].body.find(t=>t.type==='list')),inIndex=new Set(topics.map(t=>t.page));
writeFileSync('src/data/deep.json',JSON.stringify(Object.fromEntries([...notes.filter(n=>n.deep),...more.filter(n=>!n.own).map(n=>({...n,title:n.original,more:true}))].map(({slug,title,author,source,license,licenseUrl,changes,more})=>[slug,{title,author,source,license,licenseUrl,changes,more}])),null,1));
writeFileSync('src/data/java.json',JSON.stringify(javaPages));
// Short exercises that have a full explanation link to it from the top of the page
writeFileSync('src/data/explained.json',JSON.stringify(Object.fromEntries(notes.filter(n=>n.parent===n.under&&solved.some(s=>s.slug===n.parent)).map(n=>[n.parent,{href:`${BASE}/${n.slug}/`,label:n.button}]))));
writeFileSync('src/data/index.json',JSON.stringify({
  title:pages[at].title,
  order:[...pages,...more].map(p=>({label:p.title,slug:p.slug})),
  more:more.filter(n=>!n.under).map(n=>({label:n.menu,page:n.slug,id:'',items:more.filter(c=>c.under===n.slug).map(c=>({label:c.menu,page:c.slug,id:'',items:[]}))})),
  guide:pages.filter(p=>!p.solution&&!inIndex.has(p.slug)).map(p=>({label:p.title,page:p.slug,id:'',items:[...notes.filter(n=>n.parent===p.slug).map(n=>({label:n.menu,page:n.slug,id:'',items:[]})),...solved.filter(s=>s.parent===p.slug).map(s=>({label:s.title,page:s.slug,id:'',items:notes.filter(n=>n.parent===s.slug).map(n=>({label:n.menu,page:n.slug,id:'',items:[]}))}))]})),
  items:topics
},null,1)+'\n');
const menu=readFileSync('src/data/index.json','utf8');
for(const n of notes)if(menu.split(`"page": "${n.slug}"`).length!==2)throw new Error('Notes should be in the menu exactly once: '+n.slug);
console.log(`${pages.length} pages. Anchors the original links to but does not define: ${[...missing].join(', ')||'none'}`);
