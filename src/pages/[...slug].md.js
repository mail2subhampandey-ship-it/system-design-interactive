// A plain Markdown copy of every page, for pasting into an AI assistant: /cache/ has /cache.md
import {getCollection} from 'astro:content';
import javaPages from '../data/java.json';
import deep from '../data/deep.json';
export const getStaticPaths=async()=>(await getCollection('docs')).map(e=>({params:{slug:e.id},props:{title:e.data.title,body:e.body,id:e.id}}));
export const GET=({props:{title,body,id},site})=>{
  const page=new URL(`${import.meta.env.BASE_URL.replace(/\/?$/,'/')}${id==='index'?'':id+'/'}`,site).href,abs=u=>/^(mailto:|\{)/.test(u)?u:new URL(u,page).href;
  // Leave code blocks alone
  const text=body.replace(/<div class="langs">\n.*\n\n([\s\S]*?)\n\n<\/div>/g,'$1').split(/(^ *```[\s\S]*?^ *```)/m).map((s,i)=>i%2?s:s
    .replace(/<svg class="diagram"[^>]*aria-label="([^"]*)"[\s\S]*?<\/svg>/g,(m,a)=>`*Diagram: ${a}*`)
    .replace(/<p class="source">.*<\/p>\n|<\/?section[^>]*>\n/g,'') // the credit is at the top already
    .replace(/<figure class="sketch"><div>|<\/div><\/figure>/g,'').replace(/<ul class="legend">[\s\S]*?<\/ul>/g,'')
    .replace(/ ?<a class="extra"[^>]*>[^<]*<\/a>/g,'')
    .replace(/\]\(([^)\s]+)\)/g,(m,u)=>`](${abs(u)})`)
    .replace(/(href|src)="([^"]+)"/g,(m,a,u)=>`${a}="${abs(u)}"`)
    .replace(/<p align="center">\s*([\s\S]*?)<\/p>/g,(m,t)=>t.replace(/<img src="([^"]+)"[^>]*>/g,'![Diagram]($1)').replace(/<a href="([^"]+)">([\s\S]*?)<\/a>/g,'[$2]($1)').replace(/<br\/?>/g,'\n').replace(/<\/?(?:i|strong)>/g,'').replace(/^ +/gm,'').trim())).join('');
  const d=deep[id],credit=d?`${d.title} by ${d.author} (${d.source}), ${d.license}.${d.changes?' '+d.changes:''}`:id.includes('/')?'Our own notes, based on the work linked below.':'From The System Design Primer by Donne Martin (https://github.com/donnemartin/system-design-primer), CC BY 4.0.'+(javaPages.includes(id)?' The Java code is our own translation of the original Python.':'');
  return new Response(`# ${title}\n\nSource: ${page}\n${credit}\n\n${text.trim()}\n`,{headers:{'Content-Type':'text/markdown; charset=utf-8'}});
};
