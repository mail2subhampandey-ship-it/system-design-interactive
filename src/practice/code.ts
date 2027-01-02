import {EditorState} from '@codemirror/state';
import {EditorView,keymap,lineNumbers,highlightActiveLine,drawSelection} from '@codemirror/view';
import {defaultKeymap,history,historyKeymap,indentWithTab} from '@codemirror/commands';
import {bracketMatching,indentOnInput,indentUnit,HighlightStyle,syntaxHighlighting} from '@codemirror/language';
import {java} from '@codemirror/lang-java';
import {tags as t} from '@lezer/highlight';
const $=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const {slug,base}=document.body.dataset as {slug:string,base:string},key=`practice:${slug}`;
const starter:Record<string,string>=JSON.parse($('files').textContent!);
let saved:Record<string,string>={};try{saved=JSON.parse(localStorage.getItem(key)??'{}')}catch{}
const out=$('output'),run=$<HTMLButtonElement>('run'),tabs=[...document.querySelectorAll<HTMLElement>('[data-file]')];
// There are no suggestions while typing, because most interview tools don't have them
const extensions=(name:string)=>[lineNumbers(),history(),drawSelection(),highlightActiveLine(),bracketMatching(),indentOnInput(),indentUnit.of('    '),java(),
  syntaxHighlighting(HighlightStyle.define([{tag:t.keyword,color:'var(--kw)'},{tag:[t.string,t.character],color:'var(--str)'},{tag:t.comment,color:'var(--com)'},{tag:[t.typeName,t.className],color:'var(--type)'},{tag:[t.number,t.bool,t.null],color:'var(--num)'}])),
  keymap.of([{key:'Mod-Enter',run:()=>{start();return true}},...defaultKeymap,...historyKeymap,indentWithTab]),
  EditorView.contentAttributes.of({'aria-label':name}),
  EditorView.updateListener.of(u=>{if(u.docChanged){states[name]=u.state;save()}})];
const states:Record<string,EditorState>={};
const fresh=(name:string,doc:string)=>EditorState.create({doc,extensions:extensions(name)});
for(const f in starter)states[f]=fresh(f,saved[f]??starter[f]);
let file=Object.keys(starter)[0];
const view=new EditorView({state:states[file],parent:$('editor')});
const save=()=>{try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(Object.entries(states).map(([f,s])=>[f,s.doc.toString()]))))}catch{}};
const open=(f:string)=>{states[file]=view.state;file=f;view.setState(states[f]);for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.file===f))};
for(const b of tabs)b.addEventListener('click',()=>{open(b.dataset.file!);view.focus()});
$('reset').addEventListener('click',()=>{
  if(!confirm('Delete your code and start over?'))return;
  for(const f in starter)states[f]=fresh(f,starter[f]);
  view.setState(states[file]);save();say('Your code was reset.');
});
const say=(text:string)=>{out.textContent=text};
const line=(text:string)=>{const s=document.createElement('span');s.textContent=text+'\n';if(/^PASS/.test(text))s.className='pass';if(/^(FAIL|Error|Exception)/.test(text))s.className='fail';out.append(s);out.scrollTop=out.scrollHeight};
// The compiler runs in a worker, so an endless loop can't freeze the page
let worker:Worker|undefined,limit=0;
const end=()=>{clearTimeout(limit);run.disabled=false;run.textContent='Run the tests'};
const drop=()=>{worker?.terminate();worker=undefined};
function start(){
  if(run.disabled)return;
  run.disabled=true;run.textContent='Running…';
  if(!worker){
    say('Getting the Java compiler ready. The first time takes a little longer…');
    worker=new Worker(`${base}java/worker.js`,{type:'module'});
    worker.onerror=()=>{say('The Java compiler could not be loaded. Check your connection, and use a recent version of Chrome, Edge, Firefox or Safari.');drop();end()};
    worker.onmessage=({data:m})=>{
      if(m.type==='compiling')say('Compiling…');
      if(m.type==='running'){say('');limit=window.setTimeout(()=>{line('Error: the program ran for more than 10 seconds, so it was stopped. Is there an endless loop?');drop();end()},10000)}
      if(m.type==='line')line(m.text);
      if(m.type==='flood'){line('Error: the program printed more than 500 lines, so it was stopped.');drop();end()}
      if(m.type==='errors'){say('');for(const e of m.errors)line(`Error in ${e.file}, line ${e.line}: ${e.message}`);const e=m.errors.find((x:any)=>states[x.file]);if(e){open(e.file);const d=view.state.doc,l=d.line(Math.min(Math.max(e.line,1),d.lines));view.dispatch({selection:{anchor:l.from},scrollIntoView:true})}end()}
      if(m.type==='done'){if(!out.textContent)say('The program finished without printing anything.');end()}
      if(m.type==='broken'){say('The Java compiler could not be loaded: '+m.text);drop();end()}
    };
  }
  worker.postMessage(Object.fromEntries(Object.entries({...states,[file]:view.state}).map(([f,s])=>[f,s.doc.toString()])));
}
run.addEventListener('click',start);
