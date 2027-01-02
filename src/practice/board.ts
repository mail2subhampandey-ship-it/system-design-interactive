// Excalidraw, the whiteboard many companies use. The drawing and the shapes are saved in this browser only.
import {createElement,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Excalidraw,serializeAsJSON,useHandleLibrary} from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
const {slug,base}=document.body.dataset as {slug:string,base:string},key=`practice:${slug}`,shapes='practice:shapes';
(window as any).EXCALIDRAW_ASSET_PATH=`${base}excalidraw/`;
const read=(k:string)=>{try{return JSON.parse(localStorage.getItem(k)??'null')}catch{return null}};
const write=(k:string,v:string)=>{try{localStorage.setItem(k,v)}catch{}};
const saved=read(key);
// Ready-made servers, databases, queues and so on. Shapes that the reader adds or removes are remembered for every whiteboard.
const adapter={
  async load(){const mine=read(shapes);if(mine)return{libraryItems:mine};const r=await fetch(`${base}excalidraw/components.json`);return r.ok?{libraryItems:await r.json()}:null},
  save({libraryItems}:any){write(shapes,JSON.stringify(libraryItems))}
};
let wait=0;
const Board=()=>{
  const [api,setApi]=useState<any>(null);
  useHandleLibrary({excalidrawAPI:api,adapter});
  return createElement(Excalidraw,{
    excalidrawAPI:setApi,
    initialData:{elements:saved?.elements,files:saved?.files,scrollToContent:!!saved,appState:{
      ...(saved?.appState?.viewBackgroundColor&&{viewBackgroundColor:saved.appState.viewBackgroundColor}),
      // Show the shapes from the start when there is room, and keep them open
      ...(innerWidth>=1200&&{openSidebar:{name:'default',tab:'library'},defaultSidebarDockedPreference:true})}},
    UIOptions:{dockedSidebarBreakpoint:800},
    theme:document.documentElement.dataset.theme as 'light'|'dark',
    onChange:(elements:any,state:any,files:any)=>{clearTimeout(wait);wait=window.setTimeout(()=>write(key,serializeAsJSON(elements,state,files,'local')),400)}
  });
};
createRoot(document.getElementById('board')!).render(createElement(Board));
