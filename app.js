"use strict";
/* ---------- helpers ---------- */
const app=document.getElementById("app"),R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
let live=0;
function el(t,a,...k){const e=document.createElement(t);for(const x in a||{}){if(x==="on")e.onclick=a.on;else if(x==="c")e.className=a.c;else if(a[x]!==null&&a[x]!==false)e.setAttribute(x,a[x])}k.flat().forEach(c=>{if(c!==null&&c!==undefined&&c!==false)e.append(c)});return e}
/* text with `code` in it */
const rich=s=>s.split("`").map((x,i)=>i%2?el("code",{},x):x);
const pre=s=>el("pre",{tabindex:"0"},s);
function page(...k){live++;app.replaceChildren(...k.flat().filter(Boolean));scrollTo(0,0)}
const f2=s=>{s=Math.max(0,Math.ceil(s));return`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`};
const topBar=(t,back)=>el("div",{c:"row"},el("button",{c:"plain",on:back||home,"aria-label":"Back"},"‹ Back"),el("span",{c:"mut sm num"},t||""));
const every=(ms,fn)=>{const me=live,h=setInterval(()=>live===me?fn():clearInterval(h),ms)};
const BY={};[...Q,...X].forEach(q=>BY[q.id]=q);
const trackOf=q=>q.kind||TOPICS[q.t][0],T=id=>TRACKS.find(t=>t.id===id);

/* ---------- saved progress ---------- */
const KEY="next-round-v1",DAY=864e5,GAP=[6e5,DAY,2*DAY,4*DAY,8*DAY,16*DAY,32*DAY];
let S={cards:{},tests:[],mocks:[],read:{},drafts:{}},saved=true;
const isO=o=>!!o&&typeof o==="object"&&!Array.isArray(o);
function clean(o){if(!isO(o)||!isO(o.cards)||!Array.isArray(o.tests))return null;const n={cards:{},tests:[],mocks:[],read:{},drafts:{}},F=Number.isFinite;
 for(const k in o.cards){const c=o.cards[k];if(BY[k]&&isO(c)&&["b","n","r","due"].every(p=>F(c[p])))n.cards[k]={b:Math.max(0,Math.min(6,Math.round(c.b))),n:c.n,r:c.r,due:c.due}}
 const ok=r=>isO(r)&&["t","n","s"].every(p=>F(r[p]));n.tests=o.tests.filter(ok).map(r=>({t:r.t,n:r.n,s:r.s}));n.mocks=(Array.isArray(o.mocks)?o.mocks:[]).filter(ok).map(r=>({t:r.t,n:r.n,s:r.s}));
 if(isO(o.read))for(const t in TOPICS)if(o.read[t])n.read[t]=1;if(isO(o.drafts))for(const x of X)if(typeof o.drafts[x.id]==="string")n.drafts[x.id]=o.drafts[x.id].slice(0,2e4);return n}
try{S=clean(JSON.parse(localStorage.getItem(KEY)))||S}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));saved=true}catch(e){saved=false}}
function mark(id,ok){const c=S.cards[id]||{b:0,n:0,r:0};c.n++;if(ok)c.r++;c.b=ok?Math.min(6,c.b+1):0;c.due=Date.now()+GAP[c.b]-(c.b?4*36e5:0);S.cards[id]=c;save()}
const due=f=>Q.filter(q=>S.cards[q.id]&&S.cards[q.id].due<=Date.now()&&(!f||f(q)));
const MIX=["cs","web","sql","web","sql","cs","js","des","sql","web","cs","beh"];
/* due first, then new ones from easy to hard, then the weakest */
function pickSet(n,f){const L=due(f).sort((a,b)=>S.cards[a.id].b-S.cards[b.id].b).slice(0,n);
 const fresh=shuf(Q.filter(q=>!S.cards[q.id]&&(!f||f(q)))).sort((a,b)=>a.d-b.d);
 if(f)L.push(...fresh.slice(0,n-L.length));else for(let i=0;i<120&&L.length<n;i++){const j=fresh.findIndex(q=>trackOf(q)===MIX[i%MIX.length]);if(j>=0)L.push(...fresh.splice(j,1))}
 if(L.length<n)L.push(...Q.filter(q=>S.cards[q.id]&&(!f||f(q))&&!L.includes(q)).sort((a,b)=>S.cards[a.id].b-S.cards[b.id].b).slice(0,n-L.length));
 return shuf(L)}
function weakest(){const w={};Q.forEach(q=>{const c=S.cards[q.id];if(c){const x=w[q.t]=w[q.t]||[0,0];x[0]+=c.r;x[1]+=c.n}});return Object.keys(w).filter(t=>w[t][1]>=3&&w[t][0]/w[t][1]<.75).sort((a,b)=>w[a][0]/w[a][1]-w[b][0]/w[b][1])[0]}

/* ---------- home ---------- */
function home(){const d=due().length,weak=weakest(),lm=S.mocks[S.mocks.length-1],lt=S.tests[S.tests.length-1];
 page(el("div",{c:"row"},el("h1",{},"Next Round"),el("button",{c:"plain sm",on:settings},"Settings")),
 el("div",{c:"due"},el("div",{c:"row",style:"margin-bottom:14px"},el("div",{},el("b",{c:"num"},String(d)),el("p",{c:"mut sm"},d?"due for review":"due, so you'll get new ones")),el("p",{c:"mut sm num",style:"text-align:right"},`${Q.filter(q=>S.cards[q.id]).length} of ${Q.length} started`)),el("button",{c:"go",on:()=>practice(pickSet(10),home)},"Practice 10")),
 !saved&&el("p",{c:"box no",style:"margin-top:12px"},"This browser isn't saving your progress. Private windows often block it."),
 weak&&el("button",{style:"margin-top:10px;text-align:left",on:()=>lesson(weak,home)},el("strong",{},"Needs work: "),TOPICS[weak][1]," ›"),
 el("h2",{},"Test yourself"),el("div",{c:"two"},el("button",{on:mockSetup},el("strong",{},"Mock interview"),el("br"),el("span",{c:"mut sm"},"Answer out loud")),el("button",{on:()=>testIntro()},el("strong",{},"Timed test"),el("br"),el("span",{c:"mut sm"},"20 in 15:00"))),
 (lm||lt)&&el("p",{c:"mut sm num",style:"margin-top:10px"},[lm&&`Last interview: ${lm.s} of ${lm.n} key points.`,lt&&`Last test: ${lt.s} of ${lt.n}.`].filter(Boolean).join(" ")),
 el("div",{c:"two",style:"margin-top:10px"},["sql","js"].map(k=>{const a=X.filter(x=>x.kind===k);return el("button",{on:()=>codeList(k)},el("strong",{},k==="sql"?"Write SQL":"Write JavaScript"),el("br"),el("span",{c:"mut sm num"},`${a.filter(x=>S.cards[x.id]&&S.cards[x.id].r).length} of ${a.length} solved`))})),
 el("h2",{},"Learn"),el("button",{c:"deck",on:guide},el("strong",{},"What to expect"),el("p",{c:"mut sm"},"How these interviews run, and where AI fits in")),
 TRACKS.map(t=>{const a=Q.filter(q=>trackOf(q)===t.id),g=a.filter(q=>S.cards[q.id]&&S.cards[q.id].b>=3).length;return el("button",{c:"deck",on:()=>track(t.id)},el("div",{c:"row"},el("strong",{},t.n),el("span",{c:"mut sm num"},`${g}/${a.length} solid`)),el("p",{c:"mut sm"},t.s),el("div",{c:"bar"},el("i",{style:`width:${g/a.length*100}%`})))}))}
function track(id){const t=T(id),f=q=>trackOf(q)===id,mc=Q.filter(q=>f(q)&&!q.say).length;
 page(topBar(),el("h1",{style:"margin:10px 0 16px"},t.n),el("div",{c:mc>=10?"two":""},el("button",{c:"go",on:()=>practice(pickSet(10,f),()=>track(id))},"Practice"),mc>=10&&el("button",{c:"go",on:()=>testIntro(id)},"Timed test")),
 el("h2",{},"Lessons"),L.filter(l=>TOPICS[l.t][0]===id).map(l=>el("button",{c:"deck",on:()=>lesson(l.t,()=>track(id))},el("div",{c:"row"},el("strong",{},TOPICS[l.t][1]),el("span",{c:"mut sm"},S.read[l.t]?"Read":"New")))))}
function lesson(t,back){const l=L.find(x=>x.t===t),n=Q.filter(q=>q.t===t);
 page(topBar(T(TOPICS[t][0]).n,back),el("h1",{style:"margin:10px 0 16px"},TOPICS[t][1]),el("div",{c:"les"},l.parts.map(p=>p.code?pre(p.code):el("p",{},rich(p)))),el("div",{c:"box"},el("strong",{},"They may also ask: "),rich(l.next)),
 el("div",{c:"foot"},el("button",{c:"go",on:()=>{S.read[t]=1;save();practice(shuf(n),back)}},`Test me on this (${n.length})`)))}
function guide(){page(topBar(),el("h1",{style:"margin:10px 0 16px"},"What to expect"),el("div",{c:"les"},
 el("p",{},"Every company does it differently, but a .NET process often has these steps. Not all of them have every one."),
 [["Recruiter call","20 to 30 minutes on your background, pay and availability. Prepare a 90-second introduction."],["Screening test","A general test such as Wonderlic, or a timed coding quiz online."],["Technical conversation","45 to 60 minutes. Expect questions about your own projects first, then C#, ASP.NET Core, EF Core and SQL. \"Why?\" follows most answers."],["Live coding","A small API with validation, a SQL query, a bug to find, or a short algorithm problem. Talk while you work."],["Design discussion","How you'd build something familiar. They're listening for questions and trade-offs."],["Behavioral and team fit","Stories about conflict, mistakes and deadlines."]].map(([a,b])=>el("details",{},el("summary",{},a),el("p",{},b))),
 el("h2",{},"Where AI fits in"),el("ul",{},["Many companies still ban AI in interviews, and some have gone back to meeting in person.","Others let you use it and watch whether you catch its mistakes.","Expect to be asked how you use it and how you check it.","Never use it secretly. Interviewers look out for it, and the follow-up questions give it away."].map(x=>el("li",{},x))),
 el("h2",{},"Ask the recruiter"),el("ul",{},["What are the steps, and how long is each one?","Is there live coding? In which language and which editor?","May I use documentation, search or AI tools?","What does the team want this person to be good at?"].map(x=>el("li",{},x))),
 el("h2",{},"When you don't know"),el("p",{},"Say so, then reason aloud: \"I haven't used that. I'd expect it to work like ... and I'd check by ...\" That's a good answer. Bluffing isn't."),
 el("h2",{},"A simple weekly plan"),el("ul",{},["Most days: Practice 10, plus one lesson.","Twice a week: two coding exercises, without AI help.","Once a week: a mock interview, out loud."].map(x=>el("li",{},x)))),el("div",{c:"foot"},el("button",{c:"go",on:()=>practice(pickSet(10),home)},"Practice 10")))}

/* ---------- questions ---------- */
const head=q=>[el("p",{c:"tag"},q.say?"Answer out loud":q.k||(q.run?"What does it print?":TOPICS[q.t][1])),el("p",{c:"q"},rich(q.q)),q.code&&pre(q.code)];
const opts=(list,fn)=>el("div",{},list.map(o=>{const b=el("button",{c:"opt",on:()=>fn(o,b)},rich(o));b._v=o;return b}));
/* tick what you covered */
function checklist(q,on){const got=new Set();return el("div",{style:"margin-bottom:14px"},q.pts.map((p,i)=>{const c=el("input",{type:"checkbox"});c.onchange=()=>{c.checked?got.add(i):got.delete(i);on(got.size)};return el("label",{c:"ck"},c,el("span",{},rich(p)))}))}
const model=q=>el("details",{},el("summary",{},trackOf(q)==="beh"?"How to shape it":"A good answer"),el("p",{},rich(q.model)));
function practice(set,back){const list=set.map(q=>({q})),miss=new Set();let i=0,right=0,first=0;
 const result=(q,ok)=>{if(!list[i].re){first++;if(ok)right++;mark(q.id,ok)}if(!ok&&!miss.has(q)){miss.add(q);if(!q.say)list.splice(Math.min(i+4,list.length),0,{q,re:1})}};
 const next=()=>{i++;show()};
 function show(){if(i>=list.length)return done();const q=list[i].q,out=el("div",{"aria-live":"polite"}),foot=el("div",{c:"foot"}),bar=topBar(`${i+1} of ${list.length}`,back);
  const nb=t=>{const b=el("button",{c:"go",on:next},i+1>=list.length?"Finish":t||"Next");foot.replaceChildren(b);return b};
  if(q.say){const t0=Date.now(),ck=el("span",{c:"num"},"0:00");let n=0,open=false;foot.append(el("button",{c:"go",on:()=>{if(open)return;open=true;const need=Math.ceil(q.pts.length*.6);
    out.replaceChildren(el("h2",{style:"margin-top:0"},"Tick what you covered"),checklist(q,x=>n=x),model(q),el("p",{c:"mut sm",style:"margin:14px 0 0"},"They may ask next: "+q.next.join(" ")));
    foot.replaceChildren(el("button",{c:"go",on:()=>{result(q,n>=need);next()}},"Save and go on"))}},"Check my answer"));
   page(bar,head(q),el("p",{c:"mut",style:"margin-bottom:14px"},"Say it as if someone were across the table. Aim for one to two minutes. ",ck),out,foot);every(500,()=>{if(!open)ck.textContent=f2(Math.floor((Date.now()-t0)/1000))});return}
  let over=false;const area=opts(shuf([q.a,...q.w]),(v,btn)=>{if(over)return;over=true;const ok=v===q.a;area.querySelectorAll(".opt").forEach(b=>{b.disabled=true;if(b._v===q.a)b.classList.add("r");else if(b===btn)b.classList.add("w")});result(q,ok);
   out.replaceChildren(el("div",{c:"box "+(ok?"ok":"no")},el("strong",{},ok?"Right. ":"Not quite. "),rich(q.why)),!ok&&el("button",{c:"plain sm",on:()=>lesson(q.t,back)},"Leave and read the lesson ›")||"");const b=nb();b.focus({preventScroll:true});b.scrollIntoView({block:"nearest"})});
  page(bar,head(q),area,out,foot)}
 function done(){const t=[...new Set([...miss].map(q=>q.t))];page(topBar("",back),el("p",{c:"mut",style:"margin-top:20px"},"Right first time"),el("p",{c:"big num"},`${right}/${first}`),el("p",{style:"margin:14px 0"},t.length?"Worth another look:":"All clear. These come back after a longer gap."),t.map(x=>el("button",{c:"deck",on:()=>lesson(x,back)},TOPICS[x][1]," ›")),el("div",{c:"foot"},el("button",{c:"go",on:back},"Done")))}
 show()}

/* ---------- timed test ---------- */
function testIntro(id){const n=id?10:20,sec=id?450:900,back=()=>id?track(id):home();page(topBar("",back),el("h1",{style:"margin:10px 0 16px"},`${id?T(id).n+": ":""}${n} questions, ${f2(sec)} minutes`),el("div",{c:"les"},["You won't see any answers until the end.","Read the code before the options, and decide on your answer first.","You can skip a question. Skipped ones come back at the end."].map(x=>el("p",{},x))),el("div",{c:"foot"},el("button",{c:"go",on:()=>test(id,n,sec,back)},"Start the clock")))}
function buildTest(id,n){const mc=shuf(Q.filter(q=>!q.say));if(id)return mc.filter(q=>trackOf(q)===id).slice(0,n);const mix={cs:5,web:5,sql:6,js:2,des:2};return shuf(Object.keys(mix).flatMap(k=>mc.filter(q=>trackOf(q)===k).slice(0,mix[k])))}
function test(id,n,sec,back){const A=buildTest(id,n).map(q=>({q,o:shuf([q.a,...q.w]),v:null})),t0=Date.now();let queue=A.map((_,i)=>i),at=0,over=false;const left=()=>sec-(Date.now()-t0)/1000;
 function step(){if(++at>=queue.length){queue=A.map((_,i)=>i).filter(i=>A[i].v===null);at=0;if(!queue.length)return end()}draw()}
 function draw(){const x=A[queue[at]],ck=el("span",{c:"clock num"},f2(left()));const stop=el("button",{c:"plain sm",on:()=>{if(stop.dataset.sure)end();else{stop.dataset.sure=1;stop.textContent="Tap again to end"}}},"End test");
  page(el("div",{c:"row"},el("span",{c:"num"},el("strong",{},`Question ${queue[at]+1}`),el("span",{c:"mut"},` of ${n}`)),ck),head(x.q),opts(x.o,v=>{if(over)return;x.v=v;step()}),el("div",{c:"foot row"},stop,el("button",{on:step,style:"min-width:120px"},"Skip")));
  every(250,()=>{const l=left();if(l<=0)return end();ck.textContent=f2(l);ck.classList.toggle("low",l<=60)})}
 function end(){if(over)return;over=true;const s=A.filter(x=>x.v===x.q.a).length,done=A.filter(x=>x.v!==null),cat={};A.forEach(x=>{const k=trackOf(x.q);(cat[k]=cat[k]||[0,0])[1]++;if(x.v===x.q.a)cat[k][0]++});done.forEach(x=>mark(x.q.id,x.v===x.q.a));
  if(done.length){S.tests.push({t:Date.now(),n,s});S.tests=S.tests.slice(-200);save()}const bad=A.filter(x=>x.v!==x.q.a);
  page(topBar("",back),el("p",{c:"mut",style:"margin-top:14px"},"Your score"),el("p",{c:"big num"},`${s}/${n}`),el("p",{c:"num",style:"margin:12px 0 20px"},`${done.length} answered in ${f2(Math.min(sec,(Date.now()-t0)/1000))}.`),
   !id&&TRACKS.filter(t=>cat[t.id]).map(t=>el("div",{style:"margin-bottom:12px"},el("div",{c:"row sm"},el("span",{},t.n),el("span",{c:"num"},`${cat[t.id][0]} of ${cat[t.id][1]}`)),el("div",{c:"bar"},el("i",{style:`width:${cat[t.id][0]/cat[t.id][1]*100}%`})))),
   el("h2",{},bad.length?"Missed and skipped":"Nothing missed"),bad.map(x=>el("div",{c:"rv"},el("strong",{},rich(x.q.q)),x.q.code&&pre(x.q.code),el("p",{},x.v===null?"Skipped. ":["You chose: ",...rich(x.v),". "]),el("p",{},el("strong",{},"Answer: ",rich(x.q.a),". ")),el("p",{c:"mut"},rich(x.q.why)))),el("div",{c:"foot"},el("button",{c:"go",on:back},"Done")))}
 draw()}

/* ---------- mock interview ---------- */
function mockSetup(){const on=new Set(["cs","web","sql"]);const go=el("button",{c:"go",on:()=>mock([...on])},"Start the interview");
 page(topBar(),el("h1",{style:"margin:10px 0 16px"},"Mock interview"),el("div",{c:"les"},["Six questions: an opener, four technical and one story. Allow about 20 minutes.","Answer out loud, as you would to a person. Notes are optional, but you need them if you want Claude to grade you.","After each answer you get a follow-up. Scoring waits until the end, as in real life."].map(x=>el("p",{},x))),el("h2",{},"Ask me about"),
 TRACKS.filter(t=>t.id!=="beh").map(t=>{const c=el("input",{type:"checkbox"});c.checked=on.has(t.id);c.onchange=()=>{c.checked?on.add(t.id):on.delete(t.id);go.disabled=!on.size};return el("label",{c:"ck"},c,el("span",{},t.n))}),el("div",{c:"foot"},go))}
function mock(tr){const rank=q=>S.cards[q.id]?1+S.cards[q.id].b:0,say=k=>shuf(Q.filter(q=>q.say&&trackOf(q)===k)).sort((a,b)=>rank(a)-rank(b)),pool=shuf(tr).map(say),tech=[];
 for(let i=0;tech.length<4&&i<40;i++){const p=pool[i%pool.length];if(p.length)tech.push(p.shift())}
 const list=[BY.beh1,...tech,say("beh").find(q=>q.id!=="beh1")].map(q=>({q,note:"",f:q.next[R(0,1)],sec:0,got:0}));let i=0;
 function ask(){const x=list[i],t0=Date.now(),ck=el("span",{c:"clock num"},"0:00"),ta=el("textarea",{"aria-label":"Notes",placeholder:"Notes, or your answer if you want it graded. Your keyboard's microphone works here."}),fo=el("div",{}),foot=el("div",{c:"foot"});ta.oninput=()=>x.note=ta.value;
  const fin=()=>{x.sec=Math.round((Date.now()-t0)/1000);i++;i<list.length?ask():score()};
  const b=el("button",{c:"go",on:()=>{if(fo.firstChild)return fin();fo.append(el("div",{c:"box",style:"margin-top:12px"},el("strong",{},"Follow-up: "),rich(x.f)));b.textContent=i+1<list.length?"Next question":"Finish and score";b.scrollIntoView({block:"nearest"})}},"I've answered");foot.append(b);
  const quit=el("button",{c:"plain sm",on:()=>{if(quit.dataset.sure)home();else{quit.dataset.sure=1;quit.textContent="Tap again to quit"}}},"Quit");
  page(el("div",{c:"row"},el("span",{c:"num"},el("strong",{},`Question ${i+1}`),el("span",{c:"mut"},` of ${list.length}`)),ck,quit),el("p",{c:"q"},rich(x.q.q)),ta,fo,foot);every(500,()=>{const s=Math.floor((Date.now()-t0)/1000);ck.textContent=f2(s);ck.classList.toggle("low",s>240)})}
 function score(){const total=list.reduce((a,x)=>a+x.q.pts.length,0),msg=el("p",{c:"sm",role:"status",style:"margin:10px 0"});
  const send=el("button",{style:"width:100%",on:async()=>{const t=prompt_(list);try{await navigator.clipboard.writeText(t);msg.textContent="Copied. Paste it into a new Claude chat."}catch(e){const a=el("textarea",{"aria-label":"Prompt to copy"});a.value=t;msg.replaceChildren("Copy this text:",a);a.select()}}},"Copy my answers for Claude to grade");
  page(topBar("",()=>{if(confirm("Leave without saving your score?"))home()}),el("h1",{style:"margin:10px 0 8px"},"How did it go?"),el("p",{c:"mut"},"Tick only what you actually said. Being strict here is what makes it useful."),
   list.map((x,k)=>el("div",{c:"rv"},el("strong",{},`${k+1}. `,rich(x.q.q)),el("p",{c:"mut sm num"},`${f2(x.sec)} used. Follow-up: ${x.f}`),x.note.trim()&&el("details",{},el("summary",{},"Your notes"),el("p",{style:"white-space:pre-wrap"},x.note)),checklist(x.q,n=>x.got=n),model(x.q))),
   el("div",{style:"margin-top:18px"},send,msg),el("div",{c:"foot"},el("button",{c:"go",on:()=>{const s=list.reduce((a,x)=>a+x.got,0);list.forEach(x=>mark(x.q.id,x.got>=Math.ceil(x.q.pts.length*.6)));S.mocks.push({t:Date.now(),n:total,s});S.mocks=S.mocks.slice(-200);save();
    page(topBar(),el("p",{c:"mut",style:"margin-top:20px"},"Key points covered"),el("p",{c:"big num"},`${s}/${total}`),el("p",{style:"margin:14px 0"},"Questions where you missed a lot come back in Practice."),[...new Set(list.filter(x=>x.got<x.q.pts.length*.6).map(x=>x.q.t))].map(t=>el("button",{c:"deck",on:()=>lesson(t,home)},"Read: "+TOPICS[t][1]+" ›")),el("div",{c:"foot"},el("button",{c:"go",on:home},"Done")))}},"Save my score")))}
 ask()}
const prompt_=list=>`You are a senior .NET engineer who has just interviewed me for a mid-level ASP.NET and SQL Server role. Grade my answers honestly and don't be generous.

For each question give: a score from 1 to 5, what was good, what was wrong or missing, and a better answer in my own style that takes under two minutes to say. Then list the two things I should study first, and ask me one hard follow-up question. If I left an answer blank, skip it.

`+list.map((x,i)=>`Question ${i+1}: ${x.q.q}\nFollow-up: ${x.f}\nMy answer: ${x.note.trim()||"(blank)"}`).join("\n\n");

/* ---------- coding ---------- */
function codeList(k){page(topBar(),el("h1",{style:"margin:10px 0 8px"},k==="sql"?"Write SQL":"Write JavaScript"),el("p",{c:"mut",style:"margin-bottom:12px"},k==="sql"?"Your query runs on real tables in the browser. The engine is SQLite, so most T-SQL works, but not all of it. Try each one without AI.":"Your code runs in the browser against tests. Try each one without AI."),
 X.filter(x=>x.kind===k).map(x=>el("button",{c:"deck",on:()=>coding(x)},el("div",{c:"row"},el("strong",{},x.n),el("span",{c:"mut sm"},S.cards[x.id]&&S.cards[x.id].r?"Solved":["","Easy","Medium","Hard"][x.d])))))}
const grid=r=>r.columns.length?el("div",{c:"tw"},el("table",{},el("tr",{},r.columns.map(c=>el("th",{},c))),r.values.map(v=>el("tr",{},v.map(c=>el("td",{},c===null?"NULL":String(c))))))):el("p",{c:"mut",style:"margin-bottom:12px"},"No rows.");
let worker=null;
function run(x,code){return new Promise(res=>{if(worker)worker.terminate();const w=worker=new Worker("runner.js");let h;const end=r=>{clearTimeout(h);w.terminate();if(worker===w)worker=null;res(r)};h=setTimeout(()=>end({error:"The code runner didn't load. Open the app once while online, then try again."}),2e4);
 w.onerror=()=>end({error:"The code runner didn't load. Open the app once while online, then try again."});
 w.onmessage=e=>{if(e.data.ready){clearTimeout(h);h=setTimeout(()=>end({error:"Stopped after 4 seconds. Is there an endless loop?"}),4e3)}else end(e.data)};
 w.postMessage({kind:x.kind,code,sol:x.sol,tests:x.tests,ordered:x.ordered,schema:SCHEMA,seed:SEED,seed2:SEED2})})}
function coding(x){const back=()=>codeList(x.kind),ta=el("textarea",{c:"ed","aria-label":"Your code",autocapitalize:"off",autocomplete:"off",autocorrect:"off",spellcheck:"false",wrap:"off"}),out=el("div",{"aria-live":"polite",style:"margin-top:12px"}),extra=el("div",{});let peeked=false,scored=false;
 ta.value=S.drafts[x.id]??(x.start||"SELECT ");ta.oninput=()=>{S.drafts[x.id]=ta.value;save()};
 const b=el("button",{c:"go",style:"margin-top:10px",on:async()=>{b.disabled=true;b.textContent="Running…";const me=live,r=await run(x,ta.value);if(live!==me)return;b.disabled=false;b.textContent="Run and check";const d=r.done;
   if(d&&d.ok&&!scored){scored=true;mark(x.id,!peeked)}
   out.replaceChildren(...(r.error?[el("div",{c:"box no"},el("strong",{},"Error. "),r.error)]:[el("div",{c:"box "+(d.ok?"ok":"no")},el("strong",{},d.ok?"Correct. ":"Not yet. "),d.ok?rich(x.note+(x.kind==="sql"&&/\blimit\b/i.test(ta.value)?" Note that SQL Server has no `LIMIT`. Use `TOP` or `OFFSET ... FETCH` there.":"")):d.why||`${d.rows.filter(t=>t.ok).length} of ${d.rows.length} tests pass.`),
    ...(x.kind==="sql"?[el("h2",{style:"margin-top:0"},"Your result"),grid(d.table),!d.ok&&el("details",{},el("summary",{},"Expected result"),grid(d.want))||""]:[...d.rows.map(t=>el("div",{c:"rv"},el("code",{},t.expr),el("p",{style:`color:var(--${t.ok?"ok":"no"})`},t.ok?"Passed":`Expected ${t.want} and got ${t.got}`))),d.log.length?el("details",{open:""},el("summary",{},"Console"),pre(d.log.join("\n"))):""])]));out.scrollIntoView({block:"nearest"})}},"Run and check");
 const sol=el("button",{on:()=>{peeked=true;extra.replaceChildren(el("div",{style:"margin-top:12px"},pre(x.sol),el("p",{c:"mut"},rich(x.note))))}},"Show solution");
 page(topBar(["","Easy","Medium","Hard"][x.d],back),el("h1",{style:"margin:10px 0"},x.n),el("p",{style:"margin-bottom:12px"},rich(x.ask)),x.kind==="sql"&&el("details",{style:"margin-bottom:12px"},el("summary",{},"Tables"),el("pre",{},"Customers  Id, Name, Email, City\nOrders     Id, CustomerId, OrderDate, Total\nEmployees  Id, Name, Dept, Salary, ManagerId")),ta,b,out,el("div",{c:"two",style:"margin-top:10px"},el("button",{on:()=>extra.replaceChildren(el("div",{c:"box",style:"margin-top:12px"},rich(x.hint)))},"Hint"),sol),extra)}

/* ---------- settings ---------- */
function settings(){const msg=el("p",{c:"sm",role:"status",style:"margin-top:10px;min-height:22px"}),file=el("input",{type:"file",accept:"application/json,.json",hidden:""});
 file.onchange=async()=>{try{const n=clean(JSON.parse(await file.files[0].text()));if(!n)throw 0;S=n;save();msg.textContent=`Loaded ${Object.keys(n.cards).length} questions.`}catch(e){msg.textContent="That file isn't a backup from this app."}file.value=""};
 const wipe=el("button",{on:()=>{if(wipe.dataset.sure){S={cards:{},tests:[],mocks:[],read:{},drafts:{}};save();delete wipe.dataset.sure;wipe.textContent="Erase progress";msg.textContent="Progress erased."}else{wipe.dataset.sure=1;wipe.textContent="Tap again to erase everything"}}},"Erase progress");
 page(topBar(),el("h1",{style:"margin:10px 0 8px"},"Settings"),el("p",{c:"mut",style:"margin-bottom:14px"},"Your progress and code are stored only on this device. Mock interview notes aren't saved."),el("div",{style:"display:grid;gap:10px"},el("button",{on:()=>{const a=el("a",{href:URL.createObjectURL(new Blob([JSON.stringify(S)],{type:"application/json"})),download:"next-round-backup.json"});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);msg.textContent="Backup saved to your downloads."}},"Save a backup"),el("button",{on:()=>file.click()},"Load a backup"),wipe,file),msg,
 el("h2",{},"How reviews work"),el("p",{c:"mut"},"What you get right comes back after 1, 2, 4, 8, 16 and 32 days. What you miss is due again in ten minutes."),el("h2",{},"Credits"),el("p",{c:"mut"},"SQL exercises run on sql.js (MIT license), which is SQLite compiled for the browser."))}
home();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
