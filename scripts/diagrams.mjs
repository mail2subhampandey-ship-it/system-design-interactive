// Redrawn versions of the original diagrams: same boxes, labels and connections.
// Keyed by the original file name. Images not listed here are used as they are.
// Box: [id, label (| = new line), x, y, width, height, kind, README anchor, copies behind it, text size]
// Edge: [from, to, path, dashed]
const S=3;
const diagrams={
'jj3A5N8.png':{w:700,h:1000,about:'Architecture overview. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Write API Async, Write API and Read API; Write API Async to Queue to Worker Service; Worker Service to NoSQL and Object Store; Write API to SQL Write Master-Slave and Object Store; Read API to Memory Cache and SQL Read Replicas; CDN to Object Store. SQL can be split by sharding or federation.',
 groups:[['',178,626,292,130],['Sharding',30,840,305,150,'sharding'],['Federation',345,840,305,150,'federation']],
 boxes:[['client','Client',320,34,130,50,'user'],['dns','DNS',590,34,116,50,'net','domain-name-system'],['cdn','CDN',590,110,116,50,'net','content-delivery-network'],
 ['lb','Load Balancer',320,180,165,58,'net','load-balancer',S],['web','Web Server',320,300,165,58,'app','reverse-proxy-web-server',S],
 ['worker','Worker|Service',64,430,108,64,'app','task-queues',S],['queue','Queue',192,430,100,58,'net','message-queues',S],['async','Write API|Async',320,430,112,64,'app','application-layer',S],['write','Write API',448,430,112,64,'app','application-layer',S],['read','Read API',584,430,112,64,'app','application-layer',S],
 ['cache','Memory|Cache',592,550,108,64,'cache','cache',S],
 ['nosql','NoSQL',64,690,104,104,'db','nosql'],['sqlw','SQL|Write|Master-|Slave',250,690,108,108,'db','master-slave-replication',2,16],['sqlr','SQL|Read|Replicas',392,690,108,108,'db','master-slave-replication',S],['obj','Object|Store',584,690,104,104,'db'],
 ['s1','Customers|A-M|SQL',108,922,116,110,'db','sharding'],['s2','Customers|N-Z|SQL',257,922,116,110,'db','sharding'],['f1','Customers|SQL',423,922,116,110,'db','federation'],['f2','Products|SQL',572,922,116,110,'db','federation']],
 edges:[['client','dns','M385 34H528'],['client','cdn','M385 46C440 100 480 110 528 110'],['client','lb','M320 59V147'],['lb','web','M320 222V267'],['web','async','M320 342V394'],['web','write','M360 342C420 352 448 366 448 394'],['web','read','M416 312C530 320 584 350 584 394'],
 ['async','queue','M264 430H258'],['queue','worker','M142 430H134'],['worker','nosql','M64 475V634'],['worker','obj','M96 475C140 640 130 800 360 800C520 800 584 800 584 747'],
 ['write','sqlw','M430 475C410 560 270 560 250 632'],['write','obj','M462 475C462 620 520 636 562 640'],['read','cache','M592 475V514'],['read','sqlr','M545 475C500 560 410 560 394 632'],['cdn','obj','M648 110C715 200 715 600 640 690'],
 ['sqlw','sqlr','M316 690H338',1],['sqlw','s2','M324 756L340 840',1]]},
'jrUBAF7.png':{w:790,h:920,about:'Architecture overview. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Read API, Write API and Search API; Read API to Timeline Service and SQL Read Replicas; Timeline Service to Tweet Info Service, User Info Service and Memory Cache; Write API to Fan Out Service and SQL Write Master-Slave; Fan Out Service to User Graph Service, Search Service, Notification Service, Memory Cache and Object Store; Search API to Search Service; CDN to Object Store.',
 groups:[],
 boxes:[['client','Client',338,34,130,50,'user'],['dns','DNS',630,34,120,50,'net','domain-name-system'],['cdn','CDN',630,110,120,50,'net','content-delivery-network'],['lb','Load Balancer',338,140,165,58,'net','load-balancer',S],['web','Web Server',338,250,165,58,'app','reverse-proxy-web-server',S],
 ['read','Read API',245,370,116,62,'app','application-layer',S],['write','Write API',430,370,116,62,'app','application-layer',S],['sapi','Search API',630,370,124,62,'app','application-layer',S],
 ['tweet','Tweet Info|Service',66,490,120,62,'app','microservices',S],['time','Timeline|Service',245,490,116,62,'app','microservices',S],['fan','Fan Out|Service',430,490,116,62,'app','microservices',S],['graph','User Graph|Service',630,490,124,62,'app','microservices',S],
 ['user','User Info|Service',66,600,120,62,'app','microservices',S],['search','Search|Service',630,600,124,62,'app','microservices',S],['note','Notification|Service',630,710,124,62,'app','microservices',S],
 ['cache','Memory|Cache',338,660,112,64,'cache','cache',S],['sqlr','SQL|Read|Replicas',245,850,108,108,'db','master-slave-replication',S],['sqlw','SQL|Write|Master-|Slave',410,850,108,108,'db','master-slave-replication',2,16],['obj','Object|Store',600,850,104,104,'db']],
 edges:[['client','dns','M403 34H566'],['client','cdn','M403 46C460 100 500 110 566 110'],['client','lb','M338 59V107'],['lb','web','M338 182V217'],['web','read','M300 292C265 302 245 314 245 335'],['web','write','M376 292C415 302 430 314 430 335'],['web','sapi','M434 252C560 252 630 280 630 335'],
 ['read','time','M245 414V455'],['write','fan','M430 414V455'],['read','sqlr','M200 414C165 440 160 500 160 580C160 700 180 790 206 800'],
 ['time','tweet','M187 490H142'],['time','user','M210 534C200 585 175 600 142 600'],['time','cache','M255 534C255 610 258 655 278 660'],['fan','cache','M420 534C425 610 435 655 412 660'],
 ['fan','graph','M500 490H564'],['fan','search','M484 534C495 580 520 600 564 600'],['fan','note','M466 534C470 640 500 710 564 710'],['fan','obj','M446 534C450 690 480 810 543 840'],['write','sqlw','M500 380C540 400 532 520 532 620C532 780 510 850 476 858'],['sapi','search','M704 380C742 430 742 570 708 598'],['cdn','obj','M690 110C800 260 800 800 656 850'],['sqlr','sqlw','M311 850H354',1]]},
'BKsBnmG.png':{w:640,h:580,about:'High level design. Client connects to Web Server; Web Server to Write API and Read API; Write API and Read API each to SQL and Object Store; Analytics to SQL and Object Store.',
 groups:[],
 boxes:[['client','Client',205,34,130,50,'user'],['web','Web Server',205,150,165,58,'app','reverse-proxy-web-server'],['write','Write API',100,280,116,62,'app','application-layer'],['read','Read API',310,280,116,62,'app','application-layer'],['stats','Analytics',540,280,120,62,'app'],
 ['sql','SQL',100,450,108,104,'db','relational-database-management-system-rdbms'],['obj','Object|Store',310,450,108,104,'db']],
 edges:[['client','web','M205 59V117'],['web','write','M180 180C130 195 100 210 100 245'],['web','read','M230 180C280 195 310 210 310 245'],['write','sql','M92 311V394'],['write','obj','M130 311C150 360 250 350 290 397'],['read','sql','M280 311C260 360 160 350 120 397'],['read','obj','M318 311V394'],['stats','obj','M530 311C520 410 460 450 368 450'],['stats','sql','M550 311C580 600 250 580 104 506']]},
'4edXG0T.png':{w:700,h:785,about:'Scaled design. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Write API and Read API; Write API to SQL Write Master-Slave and Object Store; Read API to Memory Cache, SQL Read Replicas and Object Store; Analytics to SQL Analytics and Object Store; CDN to Object Store.',
 groups:[],
 boxes:[['client','Client',230,34,130,50,'user'],['dns','DNS',500,34,116,50,'net','domain-name-system'],['cdn','CDN',500,110,116,50,'net','content-delivery-network'],['lb','Load Balancer',230,180,165,58,'net','load-balancer',S],['web','Web Server',230,300,165,58,'app','reverse-proxy-web-server',S],
 ['write','Write API',115,430,112,62,'app','application-layer',S],['read','Read API',335,430,112,62,'app','application-layer',S],['stats','Analytics',615,430,116,62,'app',null,S],['cache','Memory|Cache',225,565,108,64,'cache','cache',S],
 ['sqlw','SQL|Write|Master-|Slave',105,715,108,108,'db','master-slave-replication',2,16],['sqlr','SQL|Read|Replicas',290,715,108,108,'db','master-slave-replication',S],['sqla','SQL|Analytics',455,715,108,104,'db'],['obj','Object|Store',620,715,104,104,'db']],
 edges:[['client','dns','M295 34H438'],['client','cdn','M295 46C350 100 390 110 438 110'],['client','lb','M230 59V147'],['lb','web','M230 222V267'],['web','write','M195 342C140 352 115 366 115 395'],['web','read','M265 342C320 352 335 366 335 395'],
 ['write','sqlw','M105 474C90 560 92 610 101 657'],['write','obj','M150 474C340 500 560 560 596 660'],['read','cache','M320 474C305 505 270 500 242 529'],['read','sqlr','M340 474C352 560 335 610 300 657'],['read','obj','M368 474C460 520 575 570 608 657'],['cdn','obj','M500 135C500 350 530 560 617 655'],
 ['stats','obj','M632 474V659'],['stats','sqla','M600 474C590 570 480 590 458 659'],['sqlw','sqlr','M165 715H234',1]]},
'OfVllex.png':{w:760,h:670,about:'Study plan. For a short timeline aim for breadth and work through some questions; medium, breadth and some depth, work through many; long, breadth and more depth, work through most. Questions come from system design, object-oriented and additional system design interview questions. Also review how to approach a system design interview question, real-world architectures and company engineering blogs.',
 groups:[['Timeline',10,184,480,104,null,106],['Review',540,184,210,446,null]],
 boxes:[['topics','System Design|Topics',250,50,190,72,'cache','index-of-system-design-topics'],['short','Short',85,248,130,54,'user'],['medium','Medium',250,248,130,54,'user'],['long','Long',415,248,130,54,'user'],['lb','Load Balancer',250,420,180,60,'net'],
 ['q1','System Design|Interview|Questions &|Solutions',85,580,148,116,'app','system-design-interview-questions-with-solutions'],['q2','Object-Oriented|Interview|Questions &|Solutions',250,580,154,116,'app','object-oriented-design-interview-questions-with-solutions'],['q3','Additional|System Design|Interview|Questions',415,580,148,116,'app','additional-system-design-interview-questions'],
 ['r1','How To Approach|A System Design|Interview|Question',645,280,186,116,'db2','how-to-approach-a-system-design-interview-question'],['r2','Real-World|Architectures',645,425,186,90,'db2','real-world-architectures'],['r3','Company|Engineering|Blogs',645,560,186,100,'db2','company-engineering-blogs']],
 edges:[['short','topics','M85 221C85 110 110 52 150 50'],['medium','topics','M250 221V91'],['long','topics','M415 221C415 110 390 52 350 50'],['short','lb','M85 275C85 370 110 418 155 420'],['medium','lb','M250 275V385'],['long','lb','M415 275C415 370 390 418 345 420'],['lb','q1','M190 450C130 465 85 480 85 517'],['lb','q2','M250 450V517'],['lb','q3','M310 450C370 465 415 480 415 517']],
 notes:[['Aim For|Breadth',98,138],['Aim For|Breadth +|Some Depth',258,128],['Aim For|Breadth +|More Depth',424,128],['Work Through|Some',98,322],['Work Through|Many',258,322],['Work Through|Most',424,322]]}
};
// Diagrams for our own notes pages
const ours={
'lecture-lb':{w:640,h:330,about:'Visitors connect to the Load Balancer, which connects to Server 1, Server 2 and Server n.',groups:[],
 boxes:[['v','Visitors',320,34,130,50,'user'],['lb','Load Balancer',320,150,170,56,'net','load-balancer'],['s1','Server 1',110,285,130,56,'app'],['s2','Server 2',320,285,130,56,'app'],['sn','Server n',530,285,130,56,'app']],
 edges:[['v','lb','M320 59V119'],['lb','s1','M270 178C250 220 110 205 110 254'],['lb','s2','M320 178V254'],['lb','sn','M370 178C390 220 530 205 530 254']]},
'lecture-sessions':{w:640,h:430,about:'The Load Balancer connects to Server 1 and Server 2, and both servers connect to one shared session storage.',groups:[],
 boxes:[['lb','Load Balancer',320,34,170,56,'net','load-balancer'],['s1','Server 1',180,170,130,56,'app'],['s2','Server 2',460,170,130,56,'app'],['ss','Shared|sessions',320,350,140,110,'db']],
 edges:[['lb','s1','M280 62C270 100 180 90 180 139'],['lb','s2','M360 62C370 100 460 90 460 139'],['s1','ss','M180 198C180 260 270 240 285 293'],['s2','ss','M460 198C460 260 370 240 355 293']]},
'lecture-master-slave':{w:640,h:380,about:'Writes go to the Master, which copies them to three slaves. Reads come from the slaves.',groups:[],
 boxes:[['w','Writes',320,30,120,46,'user'],['m','Master',320,145,120,90,'db'],['a','Slave 1',110,315,120,90,'db'],['b','Slave 2',320,315,120,90,'db'],['c','Slave 3',530,315,120,90,'db']],
 edges:[['w','m','M320 53V97'],['m','a','M285 190C270 235 110 215 110 267'],['m','b','M320 190V267'],['m','c','M355 190C370 235 530 215 530 267']],notes:[['Reads|come from|the slaves',20,200],['Copies',332,222]]},
'lecture-master-master':{w:640,h:330,about:'Master 1 and Master 2 copy changes to each other. Each also copies to its own slaves.',groups:[],
 boxes:[['m1','Master 1',170,60,130,90,'db'],['m2','Master 2',470,60,130,90,'db'],['a','Slaves',170,255,120,90,'db',null,3],['b','Slaves',470,255,120,90,'db',null,3]],
 edges:[['m1','m2','M238 45H402'],['m2','m1','M402 78H238'],['m1','a','M170 105V207'],['m2','b','M470 105V207']]},
'lecture-final':{w:640,h:690,about:'Inside the data center, two load balancers pass traffic to Web Server 1 and Web Server 2. Both web servers use two database load balancers, which connect to Master 1 and Master 2. The masters copy each other.',
 groups:[['Data center',20,92,600,588]],
 boxes:[['i','Internet',320,30,130,46,'user'],['lb','Load Balancers (2)',320,170,220,56,'net','load-balancer',2],['w1','Web Server 1',170,300,160,56,'app'],['w2','Web Server 2',470,300,160,56,'app'],['dl','Load Balancers (2)',320,435,220,56,'net','load-balancer',2],['d1','Master 1',170,600,130,90,'db'],['d2','Master 2',470,600,130,90,'db']],
 edges:[['i','lb','M320 53V139'],['lb','w1','M270 205C260 240 170 225 170 269'],['lb','w2','M370 205C380 240 470 225 470 269'],['w1','dl','M170 328C170 370 260 360 270 404'],['w2','dl','M470 328C470 370 380 360 370 404'],['dl','d1','M270 470C260 510 170 500 170 552'],['dl','d2','M370 470C380 510 470 500 470 552'],['d1','d2','M238 588H402'],['d2','d1','M402 615H238']],
 notes:[['80, 443',332,116],['80',140,235],['3306',112,362]]},
'articles-clones':{w:640,h:440,about:'Users connect to the Load Balancer, which connects to three clones running the same code. All three clones connect to one session store outside them.',groups:[['',20,196,600,116]],
 boxes:[['u','Users',320,30,130,46,'user'],['lb','Load Balancer',320,122,170,56,'net','load-balancer'],['a','Clone 1',120,246,130,56,'app'],['b','Clone 2',320,246,130,56,'app'],['c','Clone 3',520,246,130,56,'app'],['s','Sessions',320,380,140,90,'db']],
 edges:[['u','lb','M320 53V91'],['lb','a','M270 150C250 185 120 170 120 215'],['lb','b','M320 150V215'],['lb','c','M370 150C390 185 520 170 520 215'],['a','s','M120 274C120 350 190 380 247 380'],['b','s','M320 274V332'],['c','s','M520 274C520 350 450 380 393 380']],notes:[['Same code',180,284],['No user data',370,284]]},
'articles-cache':{w:640,h:250,about:'The Application asks the Cache first. If the data is not there, it asks the Database.',groups:[],
 boxes:[['app','Application',110,125,150,60,'app'],['c','Cache',510,50,130,60,'cache','cache'],['d','Database',510,190,130,90,'db','database']],
 edges:[['app','c','M185 110C300 105 320 50 442 50'],['app','d','M185 140C300 145 320 190 442 190']],notes:[['1. Ask first',240,42],['2. Only if it|is not there',240,196]]},
'articles-workers':{w:640,h:200,about:'Workers read from the Database, build objects and save them in the Cache. The Application reads finished objects from the Cache.',groups:[],
 boxes:[['d','Database',75,100,120,90,'db','database'],['w','Workers',245,100,110,60,'app',null,3],['c','Cache',410,100,110,60,'cache','cache'],['a','Application',565,100,130,60,'app']],
 edges:[['d','w','M135 100H187'],['w','c','M310 100H352'],['c','a','M465 100H497']],notes:[['Build objects',198,40],['Finished objects',350,40]]},
'articles-precompute':{w:640,h:190,about:'A script runs on a schedule and builds HTML files. The files go to the CDN, which serves Visitors.',groups:[],
 boxes:[['s','Script',75,100,110,60,'app'],['h','HTML files',245,100,120,60,'app',null,3],['c','CDN',410,100,100,60,'net','content-delivery-network'],['v','Visitors',565,100,120,60,'user']],
 edges:[['s','h','M130 100H182'],['h','c','M315 100H357'],['v','c','M505 100H463']],notes:[['Every hour',38,40]]},
'articles-queue':{w:640,h:370,about:'The User asks the Website for slow work. The Website puts a job on the Job queue and answers straight away. Workers take the job from the queue, do it, and signal to the Website that it is done. The Website tells the User.',groups:[],
 boxes:[['u','User',80,110,110,56,'user'],['f','Website',320,110,130,60,'app'],['q','Job queue',550,110,130,60,'net','message-queues'],['w','Workers',550,300,120,60,'app','task-queues',3]],
 edges:[['u','f','M135 98H252'],['f','u','M255 124H138'],['f','q','M385 110H482'],['q','w','M550 140V267'],['w','f','M490 300C380 300 320 250 320 143']],notes:[['1. Ask',170,68],['2. Started',158,142],['5. Done',158,166],['2. Job',412,80],['3. Take the job',425,205],['4. Done',345,300]]}
};
const esc=t=>t.replace(/&/g,'&amp;');
const lines=(t,x,y,size,extra='')=>{const l=t.split('|'),h=size*1.2;return`<text x="${x}" y="${(y-(l.length-1)*h/2+size*.35).toFixed(1)}" font-size="${size}"${extra}>${l.map((s,i)=>`<tspan x="${x}"${i?` dy="${h.toFixed(1)}"`:''}>${esc(s)}</tspan>`).join('')}</text>`};
const shape=(k,x,y,w,h,o)=>k==='db'?`<path d="M${x-w/2+o} ${y-h/2+12+o}a${w/2} 12 0 0 1 ${w} 0v${h-24}a${w/2} 12 0 0 1 ${-w} 0z"/>${o?'':`<path class="lid" d="M${x-w/2} ${y-h/2+12}a${w/2} 12 0 0 0 ${w} 0"/>`}`:`<rect x="${x-w/2+o}" y="${y-h/2+o}" width="${w}" height="${h}" rx="6"/>`;
function draw(file,d,link){
 const id='d-'+file.split('.')[0];
 const g=d.groups.map(([t,x,y,w,h,a,tx])=>`<rect class="group" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>${t?(a?`<a href="${link(a)}">`:'')+`<text class="small" x="${tx??x+12}" y="${y+22}" font-size="18">${t}</text>`+(a?'</a>':''):''}`).join('');
 const e=d.edges.map(([a,b,p,dash])=>`<path class="edge${dash?' dash':''}" data-ends="${a} ${b}" d="${p}"${dash?'':` marker-end="url(#${id})"`}/>`).join('');
 const b=d.boxes.map(([n,t,x,y,w,h,k,a,c=1,size=19])=>{const s=Array.from({length:c},(_,i)=>shape(k,x,y,w,h,(c-1-i)*5)).join('');const two=lines(t,x,y+(k==='db'?8:0),t.split('|').length>3&&k!=='db'?17:size,' text-anchor="middle"');const body=s+two;return a?`<a class="box ${k}" data-id="${n}" href="${link(a)}">${body}</a>`:`<g class="box ${k}" data-id="${n}">${body}</g>`}).join('');
 const t=(d.notes??[]).map(([t,x,y])=>lines(t,x,y+10,15,' class="small"')).join('');
 return wrap(file,d,`<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs>${g}${e}${b}${t}`);
}
const wrap=(file,d,inner)=>`<svg class="diagram" data-original="${file}" viewBox="0 0 ${d.w} ${d.h}" role="group" aria-label="${d.about}">${inner}</svg>`;
// CAP theorem: three rows of two linked nodes
const cap=()=>{
 const node=(x,y,n)=>`<g class="box net"><rect x="${x}" y="${y}" width="110" height="66" rx="6"/><text x="${x+(n.x?40:55)}" y="${y+41}" font-size="24" text-anchor="middle">N<tspan font-size="15" dy="6">${n.i}</tspan></text>${n.x?`<path class="mark" d="M${x+74} ${y}v36h36"/><text class="marktext" x="${x+92}" y="${y+25}" font-size="19" text-anchor="middle">x</text>`:''}</g>`;
 const row=(t,y,x,extra)=>lines(t,0,y+33,23,' class="small strong"')+`<path class="edge" d="M330 ${y+33}H490"/>`+node(220,y,{i:1,x})+node(490,y,{i:2,x})+extra;
 const up=x=>`<path class="mark" d="M${x} 262V226M${x-9} 237L${x} 226L${x+9} 237"/>`;
 return wrap('bgLMI2u.png',{w:610,h:380,about:'Consistency: nodes N1 and N2 both hold the same value x. Availability: requests can reach both N1 and N2. Partition Tolerance: the link between N1 and N2 is broken.'},
 row('Consistency',10,true,'')+row('Availability',150,false,up(275)+up(545))+row('Partition|Tolerance',300,false,'<path class="break" d="M418 308C388 322 436 340 404 360"/>'));
};
export const redraw=(file,link)=>file==='bgLMI2u.png'?cap():diagrams[file]?draw(file,diagrams[file],link):null;
export const sketch=(name,link)=>{if(!ours[name])throw new Error('No diagram '+name);return draw(name,ours[name],link)};
