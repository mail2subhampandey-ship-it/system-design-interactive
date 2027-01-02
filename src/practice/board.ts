// Excalidraw, the whiteboard many companies use. The drawing is saved in this browser only.
import {createElement} from 'react';
import {createRoot} from 'react-dom/client';
import {Excalidraw,serializeAsJSON} from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
const {slug,base}=document.body.dataset as {slug:string,base:string},key=`practice:${slug}`;
(window as any).EXCALIDRAW_ASSET_PATH=`${base}excalidraw/`;
let saved:any=null;try{saved=JSON.parse(localStorage.getItem(key)??'null')}catch{}
let wait=0;
createRoot(document.getElementById('board')!).render(createElement(Excalidraw,{
  initialData:saved?{elements:saved.elements,files:saved.files,appState:{viewBackgroundColor:saved.appState?.viewBackgroundColor},scrollToContent:true}:null,
  theme:document.documentElement.dataset.theme as 'light'|'dark',
  onChange:(elements:any,state:any,files:any)=>{clearTimeout(wait);wait=window.setTimeout(()=>{try{localStorage.setItem(key,serializeAsJSON(elements,state,files,'local'))}catch{}},400)}
}));
