// Copies topics out of the original README without changing their wording.
// Usage: npm run extract -- <path to system-design-primer>
import {readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs';
import {marked} from 'marked';
import Slugger from 'github-slugger';
const TOPICS=['cache']; // add a topic's anchor here to give it a page
const src=process.argv[2],REPO='https://github.com/donnemartin/system-design-primer';
if(!src)throw new Error('Give the path to a clone of system-design-primer');
const tokens=marked.lexer(readFileSync(src+'/README.md','utf8')),slugger=new Slugger();
for(const t of tokens)if(t.type==='heading')t.id=slugger.slug(t.text.replace(/\[([^\]]*)\]\([^)]*\)/g,'$1'));
const cut=id=>{const a=tokens.findIndex(t=>t.id===id);if(a<0)throw new Error('No heading '+id);const b=tokens.findIndex((t,i)=>i>a&&t.type==='heading'&&t.depth<=tokens[a].depth);return tokens.slice(a,b<0?undefined:b)};
const page={}; // anchor -> topic page that holds it
for(const t of TOPICS)for(const h of cut(t))if(h.id)page[h.id]??=t;
const target=(id,from)=>!page[id]?`${REPO}#${id}`:page[id]===from?`#${id}`:`../${page[id]}/#${id}`;
mkdirSync('src/content/docs',{recursive:true});mkdirSync('src/data',{recursive:true});mkdirSync('public/images',{recursive:true});
for(const t of TOPICS){
 const [head,...rest]=cut(t);
 const body=rest.map(x=>x.raw).join('')
  .replace(/\]\(#([^)\s]+)\)/g,(m,i)=>`](${target(i,t)})`)
  .replace(/src="images\/([^"]+)"/g,(m,f)=>{copyFileSync(`${src}/images/${f}`,`public/images/${f}`);return`src="../images/${f}" alt="Diagram; see its source link below"`});
 writeFileSync(`src/content/docs/${t}.md`,`---\ntitle: ${JSON.stringify(head.text)}\n---\n\n${body.trim()}\n`);
}
const tree=l=>l.items.map(i=>{const a=i.tokens.find(x=>x.type==='text').tokens.find(x=>x.type==='link'),sub=i.tokens.find(x=>x.type==='list'),id=a.href.slice(1);return{label:a.text,id,page:page[id]??null,top:TOPICS.includes(id),items:sub?tree(sub):[]}});
const index=cut('index-of-system-design-topics');
writeFileSync('src/data/index.json',JSON.stringify({title:index[0].text,items:tree(index.find(t=>t.type==='list'))},null,1)+'\n');
