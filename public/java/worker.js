// Compiles Java with OpenJDK's javac and runs it with TeaVM. Everything happens in the browser: no code is sent anywhere.
import {load} from './compiler.wasm-runtime.js';
const bytes=async f=>{const r=await fetch(new URL(f,import.meta.url));if(!r.ok)throw new Error(f+' '+r.status);return new Int8Array(await r.arrayBuffer())};
let errors=[];
// Starts Main and explains a crash in Java's own words
const START='public class PracticeStart { public static void main(String[] a) throws Throwable { try { Main.main(a); } catch (Throwable t) { System.out.println("Exception: " + t); } } }';
const ready=(async()=>{
  const [lib,sdk,run]=await Promise.all([load(new URL('compiler.wasm',import.meta.url).href),bytes('compile-classlib-teavm.bin'),bytes('runtime-classlib-teavm.bin')]);
  const c=lib.exports.createCompiler();c.setSdk(sdk);c.setTeaVMClasslib(run);
  c.onDiagnostic(d=>{if(d.severity==='error')errors.push({file:String(d.fileName??'').split('/').pop(),line:d.lineNumber,message:d.message})});
  return c;
})();
ready.catch(()=>{});
// Turns characters into lines. After 500 lines the page stops the program
let lines=0;
const printer=()=>{let s='';return{put(c){if(c===10){if(++lines<=500)postMessage({type:'line',text:s});else if(lines===501)postMessage({type:'flood'});s=''}else s+=String.fromCharCode(c)},flush(){if(s)this.put(10)}}};
onmessage=async({data:files})=>{
  let c;try{c=await ready}catch(e){postMessage({type:'broken',text:e.message});return}
  postMessage({type:'compiling'});errors=[];
  lines=0;c.clearSourceFiles();c.clearOutputFiles();
  for(const f in files)c.addSourceFile(f,files[f]);
  c.addSourceFile('PracticeStart.java',START);
  if(!c.compile()||!await c.generateWebAssembly({outputName:'app',mainClass:'PracticeStart',obfuscated:false})){postMessage({type:'errors',errors:errors.length?errors:[{file:'Main.java',line:1,message:'the code could not be compiled'}]});return}
  const out=printer(),err=printer();
  const app=await load(c.getWebAssemblyOutputFile('app.wasm'),{installImports(o){o.teavmConsole.putcharStdout=x=>out.put(x);o.teavmConsole.putcharStderr=x=>err.put(x)}});
  postMessage({type:'running'});
  try{await app.exports.main([])}catch(e){out.flush();postMessage({type:'line',text:'Exception: '+(e.message||e)})}
  out.flush();err.flush();postMessage({type:'done'});
};
