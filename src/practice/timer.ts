// 45 minutes. The step you should be on is highlighted while the time runs.
const $=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const TOTAL=45*60,clock=$('clock'),start=$('start'),steps=[...document.querySelectorAll<HTMLElement>('.steps li')];
let used=0,since=0,tick=0;
const now=()=>Math.min(TOTAL,used+(since?(Date.now()-since)/1000:0));
const show=()=>{
  const t=now(),left=Math.ceil(TOTAL-t);
  clock.textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`;
  for(const s of steps){const on=(since>0||t>0)&&t<TOTAL&&t/60>=+s.dataset.from!&&t/60<+s.dataset.to!;on?s.setAttribute('aria-current','step'):s.removeAttribute('aria-current')}
  if(t>=TOTAL&&since){stop();clock.textContent='Time is up'}
};
const stop=()=>{used=now();since=0;clearInterval(tick);start.textContent=used>=TOTAL?'Start':'Continue'};
start.addEventListener('click',()=>{
  if(since){stop();return}
  if(used>=TOTAL)used=0;
  since=Date.now();start.textContent='Pause';tick=window.setInterval(show,500);show();
});
$('again').addEventListener('click',()=>{stop();used=0;start.textContent='Start';show()});
