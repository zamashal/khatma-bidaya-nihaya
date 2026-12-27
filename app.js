'use strict';
/* ختمة البداية والنهاية — كل البيانات تُحفظ على الهاتف في localStorage تحت المفتاح KEY */
const APP='ختمة البداية والنهاية', KEY='khatma-bidaya-nihaya-v2', OLD='tahajjud-khatma-v1', CACHE='mushaf-v2', FONT=p=>`f/p${String(p).padStart(3,'0')}.woff2`;
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);

/* ---------- العدد والمعدود ---------- */
const cnt=(n,one,two,few,many)=>{
  if(n===1)return one; if(n===2)return two;
  const m=n%100; return ar(n)+' '+(m>=3&&m<=10?few:many);
};
const DAYW={now:'اليوم',each:'يوم',lbl:'يوم ',miss:'فاتك',none:'لم يفتك يوم',one:'في اليوم',plural:'الأيام'},
  NIGHTW={now:'الليلة',each:'ليلة',lbl:'ليلة ',miss:'فاتتك',none:'لم تفتك ليلة',one:'في الليلة',plural:'الليالي'};
const W=()=>K.day?DAYW:NIGHTW;
const nLay=n=>K.day?cnt(n,'يوم واحد','يومان','أيام','يومًا'):cnt(n,'ليلة واحدة','ليلتان','ليالٍ','ليلة');
const nLayin=n=>K.day?cnt(n,'يوم واحد','يومين','أيام','يومًا'):cnt(n,'ليلة واحدة','ليلتين','ليالٍ','ليلة');
const nAya=n=>cnt(n,'آية واحدة','آيتان','آيات','آية');
const nPg=n=>cnt(n,'صفحة واحدة','صفحتان','صفحات','صفحة');

/* ---------- الليلة من الظهر إلى الظهر، وتُنسب إلى اليوم الذي يليها (ليلة السبت مساء الجمعة). وختمة النهار يومها من الثالثة فجرًا ---------- */
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const tonight=(day=K.day)=>{const d=new Date(),h=d.getHours();if(day){if(h<3)d.setDate(d.getDate()-1)}else if(h>=12)d.setDate(d.getDate()+1);return keyOf(d)};
const utc=k=>{const[y,m,d]=k.split('-').map(Number);return Date.UTC(y,m-1,d)};
const diff=(a,b)=>Math.round((utc(a)-utc(b))/864e5);
const add=(k,n)=>new Date(utc(k)+n*864e5).toISOString().slice(0,10);
const fmt=(k,o)=>new Intl.DateTimeFormat('ar-EG',{timeZone:'UTC',...o}).format(utc(k));
const layla=k=>W().lbl+fmt(k,{weekday:'long'});
const laylaD=k=>`${layla(k)} ${fmt(k,{day:'numeric',month:'long'})}`;
const dateD=k=>fmt(k,{day:'numeric',month:'long',year:'numeric'});

/* ---------- الجدول ---------- */
const seg=([s,a,b])=>a===1&&b===AYAHS[s-1]?SURAHS[s-1]:`${SURAHS[s-1]} (${ar(a)}–${ar(b)})`;
const segs=l=>{
  if(!l.length)return '';
  const full=l.every(([s,a,b])=>a===1&&b===AYAHS[s-1]);
  if(full&&l.length>3)return `من ${SURAHS[l[0][0]-1]} حتى ${SURAHS[l[l.length-1][0]-1]}`;
  return l.map(seg).join(' و');
};
SPLIT[1]=[[AYAHS.map((n,i)=>[i+1,1,n]),[]]];
const posAtPage=p=>PLANS[FREE][0].ay.findIndex(k=>ayPage.get(k)[1]>=p);
function retime(d){                           // تغيير وقت القراءة ينقل التواريخ المسجلة إلى حسابه
  if(d===K.day)return;const x=diff(tonight(d),tonight(K.day));K.day=d;if(!x)return;
  K.start=add(K.start,x);for(const n in K.done)K.done[n].d=add(K.done[n].d,x);
  K.log=Object.fromEntries(Object.entries(K.log).map(([a,v])=>[add(a,x),v]));
}
const PLANS=Object.fromEntries(Object.entries(SPLIT).map(([id,nights])=>[id,nights.map(([a,b])=>{
  const order=[...a,...b].sort((x,y)=>x[0]-y[0]||x[1]-y[1]), ay=[];   // القراءة بترتيب المصحف
  for(const[s,f,t]of order)for(let i=f;i<=t;i++)ay.push(s*1000+i);
  return{a:segs(a),b:segs(b),ay};
})]));
const KINDS={
  57:{name:'ختمة القانتين',who:'عن أبي هريرة رضي الله عنه، قال رسول الله صلى الله عليه وسلم:',src:'أخرجه ابن خزيمة (١١٤٢)',
    h:'«مَنْ قَرَأَ فِي لَيْلَةٍ مِائَةَ آيَةٍ لَمْ يُكْتَبْ مِنَ الْغَافِلِينَ، أَوْ كُتِبَ مِنَ الْقَانِتِينَ»'},
  30:{name:'ختمة القانتين المخلصين',who:'عن أبي هريرة رضي الله عنه، قال رسول الله صلى الله عليه وسلم:',src:'أخرجه الحاكم في المستدرك، وقال: صحيح على شرط مسلم',
    h:'«مَنْ صَلَّى فِي لَيْلَةٍ بِمِائَةِ آيَةٍ لَمْ يُكْتَبْ مِنَ الْغَافِلِينَ، وَمَنْ صَلَّى فِي لَيْلَةٍ بِمِائَتَيْ آيَةٍ فَإِنَّهُ يُكْتَبُ مِنَ الْقَانِتِينَ الْمُخْلَصِينَ»'},
  6:{name:'ختمة المقنطرين',who:'عن عبد الله بن عمرو بن العاص رضي الله عنهما، قال رسول الله صلى الله عليه وسلم:',src:'أخرجه أبو داود (١٣٩٨)',
    h:'«مَنْ قَامَ بِعَشْرِ آيَاتٍ لَمْ يُكْتَبْ مِنَ الْغَافِلِينَ، وَمَنْ قَامَ بِمِائَةِ آيَةٍ كُتِبَ مِنَ الْقَانِتِينَ، وَمَنْ قَامَ بِأَلْفِ آيَةٍ كُتِبَ مِنَ الْمُقَنْطِرِينَ»'}
};
const FREE=1; // الختمة الحرة: ورد واحد هو المصحف كله، بلا عدد ولا موعد
KINDS[FREE]={name:'ختمة حرة'};
const ORDER=[57,30,6,FREE], isKind=n=>ORDER.some(p=>KINDS[p].name===n);
const hadith=p=>!KINDS[p].h?'':`<p class="soft">${KINDS[p].who}</p><blockquote class="hadith">${KINDS[p].h}</blockquote><p class="soft">${KINDS[p].src}</p>`;
const avgA=p=>Math.round(6236/p), avgP=p=>Math.round(604/p);
const ORD=[0];for(const n of AYAHS)ORD.push(ORD[ORD.length-1]+n);       // رتبة الآية في المصحف
const rank=k=>ORD[(k/1000|0)-1]+k%1000-1;
const JUZ=[1001,2142,2253,3093,4024,4148,5082,6111,7088,8041,9093,11006,12053,15001,17001,18075,21001,23001,25021,27056,29046,33031,36028,39032,41047,46001,51031,58001,67001,78001].map(rank);
const juzOf=k=>JUZ.filter(j=>j<=rank(k)).length;
const nameOf=k=>`${SURAHS[(k/1000|0)-1]} ${ar(k%1000)}`;

/* ---------- الحالة: عدة ختمات، لكل منها اسم وعلامة ونوع وتقدم مستقل. K هي الختمة المفتوحة ---------- */
const COLORS=[['#e0b85c','ذهبي'],['#5cc7ba','فيروزي'],['#ee8fa0','وردي'],['#86b6f2','أزرق'],['#f09a5f','برتقالي'],['#bfa2ec','بنفسجي']];
const newK=o=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:'ختمة التهجد',color:0,plan:57,day:false,start:null,done:{},pos:{},log:{},history:[],...o});
const fresh=()=>({v:2,cur:null,list:[],paper:false,hint:false});
let S=fresh(), K=newK({name:KINDS[57].name}), canSave=true;
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x), day=x=>/^\d{4}-\d\d-\d\d$/.test(x);
function clean(k){                            // لا يُقبل من نسخة محفوظة إلا ما صحّ شكله
  if(!obj(k)||!day(k.start)||!obj(k.done)||!obj(k.pos)||!SPLIT[k.plan||57])return null;
  const o=newK({name:String(k.name||'ختمة التهجد').slice(0,40),color:k.color in COLORS?+k.color:0,plan:+(k.plan||57),day:!!k.day,start:k.start});
  if(/^[a-z0-9]{4,20}$/.test(k.id))o.id=k.id;
  for(const n in k.done)if(n>=1&&n<=o.plan&&day(k.done[n]?.d))o.done[n]={d:k.done[n].d};
  for(const n in k.pos)if(n>=1&&n<=o.plan&&k.pos[n]>0)o.pos[n]=Math.floor(k.pos[n]);
  for(const d in k.log||{})if(day(d)&&k.log[d]>0)o.log[d]=Math.floor(k.log[d]);
  o.history=(Array.isArray(k.history)?k.history:[]).filter(h=>obj(h)&&day(h.start)).map(h=>({start:h.start,end:day(h.end)?h.end:h.start,total:+h.total||0,done:+h.done||0,nights:+h.nights||0,best:+h.best||0,plan:+h.plan||57,ay:+h.ay||0}));
  return o;
}
function load(o){                             // يقبل صيغة الإصدار الأول (ختمة واحدة) والثاني
  if(!obj(o))return null;
  const list=(o.v===1?[o]:Array.isArray(o.list)?o.list:[]).map(clean).filter(Boolean);
  if(!list.length)return null;
  return{...fresh(),list,cur:list.some(k=>k.id===o.cur)?o.cur:list[0].id,paper:!!o.paper,hint:!!o.hint};
}
const bind=()=>{K=S.list.find(k=>k.id===S.cur)||S.list[0]||newK({name:KINDS[57].name});S.cur=S.list.length?K.id:null};
for(const key of[KEY,OLD]){try{const o=load(JSON.parse(localStorage.getItem(key)));if(o){S=o;break}}catch{}}
bind();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));canSave=true}catch{canSave=false}};
const PL=()=>PLANS[K.plan];
const free=()=>K.plan===FREE, pct=()=>Math.floor(posOf(1)/6236*100)+'';
const lastRead=()=>[...Object.values(K.done).map(x=>x.d),...Object.keys(K.log)].sort().pop();
const using=(k,f)=>{const was=K;K=k;try{return f()}finally{K=was}};
const isDone=n=>!!K.done[n];
const doneCount=()=>Object.keys(K.done).length;
const current=()=>{for(let n=1;n<=K.plan;n++)if(!isDone(n))return n;return 0};
const len=n=>PL()[n-1].ay.length;
const posOf=n=>isDone(n)?len(n):Math.min(K.pos[n]||0,len(n));
const logAdd=(k,x)=>{const v=Math.max(0,(K.log[k]||0)+x);if(v)K.log[k]=v;else delete K.log[k]};
function setPos(n,i){                       // i = عدد ما قُرئ من آيات ورد الليلة n
  i=Math.max(0,Math.min(i,len(n)));const old=posOf(n),k=tonight();
  if(i===old&&!(i===len(n)&&!isDone(n)))return;
  if(isDone(n)&&i<len(n)){logAdd(K.done[n].d,i-old);delete K.done[n]}
  else logAdd(k,i-old);
  if(i===len(n)){K.done[n]={d:k};delete K.pos[n]}else if(i)K.pos[n]=i;else delete K.pos[n];
  save();
}
function pace(){
  const t=tonight(), el=Math.max(0,diff(t,K.start)), D=doneCount(), R=K.plan-D;
  const now=Object.values(K.done).some(x=>x.d===t), spent=el+(now?1:0), delta=D-spent;
  const end=k=>({k,total:diff(k,K.start)+1});
  const steady=end(add(t,R-(now?0:1)));
  let own=null;
  if(spent>=3&&D&&delta){const e=end(add(t,Math.ceil(R*spent/D)-(now?0:1)));if(e.k!==steady.k)own=e}
  return{t,el,D,R,now,spent,delta,steady,own,plan:end(add(K.start,K.plan-1))};
}

/* ---------- الواجهة ---------- */
const app=$('#app');let tab='home';
const star=(c,i)=>`<svg class="${c}" style="--i:${i}" aria-hidden="true"><use href="#star"/></svg>`;
const ROWS={57:[1,3,5,6,7,7,7,7,7,7],30:[1,3,5,7,7,7],6:[1,2,3],1:[1,3,5,7,7,7]};
const ribbon='<svg class="rib" viewBox="0 0 14 20" aria-hidden="true"><path d="M1 0h12v20l-6-5-6 5Z"/></svg>';
const kc=k=>`style="--k:${COLORS[k.color][0]}"`;
function mihrab(all){                         // نجمة لكل ورد: تمتلئ من القاعدة، والورد الأخير هو رأس المحراب
  const J=free();let top=J?30:K.plan;const at=J?posOf(1):0,cur=J?JUZ.filter(j=>j<=at).length:current();
  return ROWS[K.plan].map(c=>{top-=c;let h='';for(let i=1;i<=c;i++){const n=top+i;h+=star(all||(J?at>=(JUZ[n]??6236):isDone(n))?'on':K.start&&n===cur?'now':'',n)}return`<span class="${K.plan===6?'big':''}">${h}</span>`}).join('');
}
const iOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let installEvt=null;
// كروم يطلق هذا الحدث بعد لمسة ونحو ٣٠ ثانية من التصفح؛ نمنع إشعاره ونعرض زر «تثبيت» في الشريط العلوي بدلًا منه
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;banner();if(tab==='help')render()});
addEventListener('appinstalled',()=>{installEvt=null;hideBanner(3650);if(tab==='help')render();toast('ثُبّت التطبيق. افتحه من الشاشة الرئيسية')});
const HIDE='khatma-install-hide';
const hideBanner=days=>{try{localStorage.setItem(HIDE,Date.now()+days*864e5)}catch{}$('#inst').hidden=true};
function banner(){                            // شريط التثبيت: يظهر من أول زيارة، ولا يظهر في التطبيق المثبّت
  const el=$('#inst');let until=0;try{until=+localStorage.getItem(HIDE)||0}catch{}
  const phone=iOS||/Android/i.test(navigator.userAgent);
  el.hidden=!$('#upd').hidden||window.top!==window||standalone()||tab==='help'||Date.now()<until||!(phone||installEvt);
  if(MOVED){el.hidden=!$('#upd').hidden;$('p',el).innerHTML='انتقل التطبيق<small>إلى رابط جديد</small>';$('#inst-go').textContent='انقل إنجازي';$('#inst-x').hidden=true;return}
  $('#inst-go').textContent=installEvt||!iOS?'تثبيت':'طريقة التثبيت';
}
$('#inst-go').onclick=()=>MOVED?acts.move():installEvt?acts.install():acts.help();
$('#inst-x').onclick=()=>hideBanner(14);

const planCard=(p,on)=>`<label class="card"><input type="radio" name="plan" value="${p}" ${on?'checked':''}><span><b>${KINDS[p].name}</b><small>${p===FREE?'من الفاتحة إلى الناس، بلا عدد محدد ولا موعد':`${cnt(p,'','','ليالٍ','ليلة')}، بمتوسط ${nAya(avgA(p))} ونحو ${nPg(avgP(p))}`}</small></span></label>`;
const planPick=on=>`<fieldset><legend>نوع الختمة</legend>${ORDER.map(p=>planCard(p,p===on)).join('')}</fieldset>`;
const intro=()=>free()?'تقف حيث شئت، وتتابع متى شئت من حيث وقفت':'تقرأ في كل ورد من بداية المصحف ومن نهايته حتى يلتقي الطرفان';
const beginT=()=>free()?'ابدأ الختمة الحرة':'ابدأ من '+layla(tonight());
function viewStart(){
  const inst=!standalone()?`${iOS&&offline.on?'<p class="note">ثبّت التطبيق أولًا ثم ابدأ من داخله، فالآيفون يحفظ إنجاز التطبيق المثبّت منفصلًا عن سفاري.</p>':''}<button class="line" data-act="help">كيف أثبّته على هاتفي؟</button>`:'';
  return`<div class="start"><h1>${APP}</h1><div class="mihrab" id="s-m" aria-hidden="true">${mihrab()}</div>
  <p class="soft" id="s-i">${intro()}</p>
  ${planPick(K.plan)}
  ${inst}<div class="go"><button class="gold" data-act="begin" id="s-b">${beginT()}</button>
  <button class="line" data-act="add">اسم آخر، أو بدأتُ من قبل</button>
  <button class="link" style="text-align:center" data-act="restore">استعادة نسخة محفوظة</button></div>
  <div id="s-h">${hadith(K.plan)}</div></div>`;
}
const chips=()=>`<div class="chips" role="group" aria-label="الختمات">${S.list.map(k=>`<button data-act="pick" data-id="${k.id}" ${kc(k)} aria-pressed="${k===K}">${ribbon}<span>${esc(k.name)}</span><small>${k.plan===FREE?ar(using(k,pct))+'٪':`${ar(Object.keys(k.done).length)}/${ar(k.plan)}`}</small></button>`).join('')}<button data-act="add">+ ختمة</button></div>`;
function paceView(p){
  let h,s='';
  if(p.delta<0){const b=-p.delta;h=`متأخر ${nLayin(b)}`;
    s=K.plan===6?`يتأخر الختم عن موعده بـ${nLayin(b)}.`:p.R>=2*b?`اقرأ وردين بدل ورد في ${nLayin(b)} تعد إلى موعدك.`:`اقرأ أكثر من ورد ${W().one} لتقترب من موعدك.`}
  else if(p.delta>0){h=`متقدم ${nLayin(p.delta)}`;s=`تختم في ${nLayin(p.steady.total)} بدل ${ar(K.plan)}.`}
  else{h='على الموعد';s=p.now?`أتممت ورد ${W().now}.`:p.D?`بقي ورد ${W().now}.`:'هذا وردك الأول.'}
  return`<section class="pace"><h2>${h}</h2><p class="soft">${s}</p>
  <dl class="when"><div><dt>الموعد الأصلي للختم</dt><dd>${laylaD(p.plan.k)}</dd></div>
  <div><dt>إن قرأت وردًا كل ${W().each}</dt><dd>${laylaD(p.steady.k)}</dd></div>
  ${p.own?`<div><dt>بوتيرتك إلى الآن</dt><dd>${laylaD(p.own.k)}</dd></div><div><dt>المدة بوتيرتك</dt><dd>${nLay(p.own.total)}</dd></div>`:''}</dl></section>`;
}
function viewHome(){
  const n=current();if(!n)return viewDone();if(free())return viewFree();
  const w=PL()[n-1],i=posOf(n),p=pace(),L=len(n),pg=pagesOf(n).length;
  return`<div class="top"><h1>${APP}</h1><p class="soft">${esc(laylaD(p.t))}</p></div>${chips()}
  <section class="hero"><div><p>${p.now?`أتممت ورد ${W().now}، وبعده`:'الورد'}</p><span class="n">${ar(n)}</span><p class="soft">من ${cnt(K.plan,'','','أوراد','وردًا')}</p></div>
  <button class="mihrab" data-act="table" aria-label="أنجزت ${ar(p.D)} من ${ar(K.plan)}، افتح الجدول">${mihrab()}</button></section>
  <section class="wird"><dl>${w.a?`<div><dt>من بداية المصحف</dt><dd>${w.a}</dd></div>`:''}${w.b?`<div><dt>من نهاية المصحف</dt><dd>${w.b}</dd></div>`:''}</dl>
  <p class="soft">${nAya(L)}، ${nPg(pg)}</p>
  ${i?`<div class="pos"><p>بلغتَ ${nameOf(w.ay[i-1])}، وبقي ${nAya(L-i)}</p><div class="bar"><i style="width:${i/L*100}%"></i></div></div>`:''}
  <div class="go"><button class="gold" data-act="read" data-n="${n}">${i?'تابع القراءة':p.now?'اقرأ الورد التالي':'اقرأ'}</button>
  <button class="line" data-act="finish" data-n="${n}">${p.now?'أتممتُ هذا الورد أيضًا':'أتممتُ الورد'}</button></div></section>
  ${paceView(p)}${canSave?'':'<p class="note">تعذّر الحفظ على هذا المتصفح. لعلك في نافذة خاصة.</p>'}<div id="net" class="net"></div>`;
}
function viewFree(){
  const i=posOf(1),k=PL()[0].ay[i],pg=ayPage.get(k)[0],t=tonight(),got=Object.values(K.log).reduce((a,b)=>a+b,0),days=Math.max(1,diff(t,K.start)+(K.log[t]?1:0)),rate=got/days;
  return`<div class="top"><h1>${APP}</h1><p class="soft">${esc(laylaD(t))}</p></div>${chips()}
  <section class="hero"><div><p>${i?'تتابع من صفحة':'تبدأ من صفحة'}</p><span class="n ${pg>99?'s':''}">${ar(pg)}</span><p class="soft">من ${nPg(604)}</p></div>
  <button class="mihrab" data-act="table" aria-label="نجمة لكل جزء أتممته، افتح الفهرس">${mihrab()}</button></section>
  <section class="wird"><dl><div><dt>موضعك</dt><dd>${nameOf(k)}</dd></div></dl><p class="soft">الجزء ${ar(juzOf(k))}، وقرأت ${nAya(i)} من ${ar(6236)} (${ar(pct())}٪)${K.log[t]?`، منها ${ar(K.log[t])} ${W().now}`:''}</p>
  <div class="pos"><div class="bar"><i style="width:${i/6236*100}%"></i></div></div>
  <div class="go"><button class="gold" data-act="read" data-n="1">${i?'تابع القراءة':'اقرأ'}</button><button class="line" data-act="page">حدّد موضعي برقم الصفحة</button></div></section>
  <section class="pace">${got&&days>=3?`<h2>${nAya(Math.round(rate))} ${W().one}</h2><p class="soft">هذا متوسط قراءتك منذ بدأت، ولا موعد لهذه الختمة.</p><dl class="when"><div><dt>الختم بهذه الوتيرة</dt><dd>${laylaD(add(t,Math.ceil((6236-i)/rate)))}</dd></div><div><dt>${K.day?'أيام القراءة':'ليالي القراءة'}</dt><dd>${ar(Object.keys(K.log).length)} من ${ar(days)}</dd></div></dl>`
  :`<h2>لا موعد لهذه الختمة</h2><p class="soft">اقرأ ما شئت متى شئت. وبعد أيام من القراءة يظهر هنا متوسطك والموعد المتوقع لختمك.</p>`}</section>
  ${canSave?'':'<p class="note">تعذّر الحفظ على هذا المتصفح. لعلك في نافذة خاصة.</p>'}<div id="net" class="net"></div>`;
}
function viewIndex(){                          // فهرس السور للختمة الحرة
  const i=posOf(1);
  return`${chips()}<h1 style="font-size:32px">فهرس السور</h1><p class="soft">اضغط السورة لفتحها. لا يتغير موضعك حتى تضع علامتك أو تتابع القراءة منه.</p>
  <form class="goto" data-goto><label for="g-p">اذهب إلى صفحة</label><input id="g-p" type="number" inputmode="numeric" min="1" max="604" required><button class="line">افتح</button></form>`+
  SURAHS.map((n,x)=>{const a=ORD[x],b=ORD[x+1],pg=ayPage.get((x+1)*1000+1)[0],st=i>=b?'تمّت':i>a?`قرأت ${ar(i-a)} من ${nAya(b-a)}`:nAya(b-a);
    return`<div class="row idx ${i>=a&&i<b?'now':''}"><b>${ar(x+1)}</b><button class="open" data-act="read" data-n="1" data-p="${pg}">${n}<small>${st}</small></button><span class="soft">${ar(pg)}</span></div>`}).join('');
}
function viewTable(){
  if(free())return viewIndex();
  const c=current();
  return`${chips()}<h1 style="font-size:32px">جدول ${esc(K.name)}</h1><p class="soft">اضغط الورد لقراءته، والنجمة لتسجيل إتمامه.</p>
  ${c>4?`<button class="link jump" data-act="jump">انتقل إلى الورد ${ar(c)}</button>`:'<div class="jump"></div>'}`+
  PL().map((w,i)=>{const n=i+1,d=K.done[n],q=d?0:posOf(n);
    return`<div class="row ${n===c?'now':''}" id="n${n}"><b>${ar(n)}</b><button class="open" data-act="read" data-n="${n}">${[w.a,w.b].filter(Boolean).join('، ')}<small>${d?`تمّت ${laylaD(d.d)}`:q?`قرأت ${ar(q)} من ${nAya(len(n))}`:nAya(len(n))}</small></button>
    <button class="chk" data-act="toggle" data-n="${n}" aria-pressed="${!!d}" aria-label="إتمام الورد ${ar(n)}">${star('',0)}</button></div>`}).join('');
}
function sums(){
  const end=current()?tonight():lastDone(), N=Math.max(1,diff(end,K.start)+1), days=[];
  for(let i=0;i<N;i++)days.push(K.log[add(K.start,i)]||0);
  const live=current()&&!days[N-1]?days.slice(0,-1):days;      // ليلة اليوم لا تُحسب فائتة قبل انقضائها
  let run=0,best=0;for(const x of live){run=x?run+1:0;best=Math.max(best,run)}
  let ay=0;for(let n=1;n<=K.plan;n++)ay+=posOf(n);
  const pg=new Set();for(let n=1;n<=K.plan;n++){const q=posOf(n);if(q)for(const k of PL()[n-1].ay.slice(0,q))pg.add(ayPage.get(k)?.[1])}
  return{end,N:live.length,days:live,best,ay,pages:pg.size,nights:live.filter(Boolean).length,missed:live.filter(x=>!x).length,max:Math.max(0,...live)};
}
const lastDone=()=>Object.values(K.done).map(x=>x.d).sort().pop();
const fig=(v,l)=>`<div><b>${v}</b><span class="soft">${l}</span></div>`;
const barsV=(q,from)=>`<div class="bars" role="img" aria-label="عدد الآيات في كل ورد">${q.days.map(x=>`<i class="${x?'':free()?'e':'z'}" style="height:${x/Math.max(1,q.max)*100}%"></i>`).join('')}</div><div class="axis"><span>${dateD(from)}</span><span>${q.N>1?dateD(add(from,q.N-1)):''}</span></div>`;
function viewStats(){
  const q=sums(),D=doneCount();
  return`${chips()}<h1 style="font-size:32px">${esc(K.name)}</h1><div class="figs">${free()?fig(ar([...JUZ.slice(1),6236].filter(j=>q.ay>=j).length),`من ${ar(30)} جزءًا`):fig(`${ar(D)}`,`من ${cnt(K.plan,'','','أوراد','وردًا')}`)}${fig(ar(Math.floor(q.ay/6236*100))+'٪','من القرآن الكريم')}${fig(ar(q.ay),'آية مقروءة')}${fig(ar(q.best),'أطول تتابع بـ'+W().plural)}</div>
  <section class="sec" style="padding-top:0"><h2>آيات كل ${W().each}</h2>${q.N?barsV(q,K.start):''}<p class="soft">${free()&&q.N?`قرأت في ${ar(q.nights)} من ${nLay(q.N)}.`:!q.N?'يظهر هنا ما قرأته.':q.missed?`${W().miss} ${nLay(q.missed)} من ${ar(q.N)}، وهي المعلّمة بالأحمر.`:W().none+'.'}</p></section>
  ${K.history.length?`<section class="sec"><h2>ختمات سابقة</h2>${histV()}</section>`:''}
  <section class="sec"><h2>العمل دون نت</h2><div id="net" class="net" style="margin:0"></div><button class="line" data-act="help">طريقة التثبيت على الهاتف</button></section>
  <section class="sec"><h2>نسخة احتياطية</h2><p class="soft">إنجازك في كل الختمات محفوظ على هذا الهاتف وحده. انسخ الرمز واحفظه إن أردت نقله إلى هاتف آخر.</p><div class="two"><button class="line" data-act="backup">نسخ الرمز</button><button class="line" data-act="restore">استعادة</button></div></section>
  ${offline.on?`<section class="sec"><h2>التحديثات</h2><p class="soft">النسخة ${ar(VERSION)}. يظهر إشعار أعلى التطبيق عند صدور نسخة جديدة وأنت متصل بالإنترنت.</p><button class="line" data-act="check">البحث عن تحديث</button></section>`:''}
  <section class="sec"><h2>هذه الختمة</h2><p class="soft">${free()?'ختمة حرة من الفاتحة إلى الناس، بلا عدد محدد ولا موعد':`${KINDS[K.plan].name}: ${cnt(K.plan,'','','أوراد','وردًا')}، بمتوسط ${nAya(avgA(K.plan))} في الورد`}</p><div class="mid">${hadith(K.plan)}</div><button class="line" data-act="edit">تغيير الاسم والعلامة والوقت</button><button class="line" data-act="reset">إعادة الختمة من أولها</button><button class="line red" data-act="del">حذف الختمة</button></section>`;
}
const histV=()=>K.history.slice().reverse().map(h=>`<div class="hist"><span>${dateD(h.start)}${h.done<h.plan?' <span class="soft">لم تكتمل</span>':''}</span><b>${h.done<h.plan?h.plan===FREE?ar(Math.floor(h.ay/6236*100))+'٪':`${ar(h.done)} من ${ar(h.plan)}`:nLay(h.total)}</b></div>`).join('');
function viewDone(){
  const q=sums(),e=lastDone(),total=diff(e,K.start)+1,d=K.plan-total;
  return`${chips()}<div class="done"><h1>تمّت الختمة</h1><div class="mihrab" aria-hidden="true">${mihrab(true)}</div>
  <p style="font-size:18px">أتممت «${esc(K.name)}» في ${nLayin(total)}${free()?'':d>0?`، قبل موعدك بـ${nLayin(d)}`:d<0?`، بعد موعدك بـ${nLayin(-d)}`:'، على موعدك تمامًا'}.</p>
  <p class="soft">من ${laylaD(K.start)} إلى ${laylaD(e)}</p>
  <p class="hadith">اللهم اجعل القرآن الكريم ربيع قلوبنا ونور صدورنا</p>
  <div class="figs">${fig(ar(6236),'آية')}${fig(ar(q.nights),K.day?'يوم قراءة':'ليلة قراءة')}${fig(ar(q.best),'أطول تتابع بـ'+W().plural)}${fig(ar(q.max),'أكثر ما قرأت '+W().one)}</div>
  <div style="width:100%">${barsV(q,K.start)}</div><p class="soft">${free()?'':q.missed?`${W().miss} ${nLay(q.missed)}.`:W().none+'.'}</p>
  <button class="gold" data-act="reset">إعادة الختمة</button></div>
  ${K.history.length?`<section class="sec"><h2>ختمات سابقة</h2>${histV()}</section>`:''}`;
}
function render(){
  banner();
  $('#tabs').hidden=!K.start;document.body.style.setProperty('--k',COLORS[K.color][0]);
  if(tab==='help'){$('#tabs').hidden=!K.start;app.innerHTML=viewHelp();for(const b of $('#tabs').children)b.removeAttribute('aria-current');offline.draw();return}
  if(!K.start){app.innerHTML=viewStart();return}
  app.innerHTML=tab==='table'?viewTable():tab==='stats'?viewStats():viewHome();
  for(const b of $('#tabs').children)b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
  const on=$('.chips [aria-pressed=true]');                    // أظهر الختمة المفتوحة في الشريط
  if(on){const c=on.parentElement,r=on.getBoundingClientRect(),q=c.getBoundingClientRect();c.scrollLeft+=r.left+r.width/2-q.left-q.width/2}
  offline.draw();
}
const ICON={
  link:'<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.300 1.300M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.300-1.300"/>',
  share:'<path d="M12 15V3m-4 4 4-4 4 4M8 10H6v11h12V10h-2"/>',
  add:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8m-4-4h8"/>',
  toggle:'<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="17" cy="12" r="3" fill="currentColor"/>',
  dots:'<path stroke-width="3.500" d="M12 5v.01M12 12v.01M12 19v.01"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  install:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M12 7v7m-3-3 3 3 3-3"/>',
  save:'<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
  plane:'<path d="M12 2c1 0 1.500 1.500 1.500 3v4l7.500 4.500v2l-7.500-2.300v4.300l2.500 2v1.500L12 20l-4 1v-1.500l2.500-2v-4.300L3 15.500v-2L10.500 9V5c0-1.500.5-3 1.500-3Z"/>'};
const UA=navigator.userAgent, inApp=/FBAN|FBAV|Instagram|WhatsApp|Snapchat|TikTok|musical_ly|Twitter|; wv\)/i.test(UA), samsung=/SamsungBrowser/i.test(UA), android=/Android/i.test(UA);
let helpOS=iOS?'ios':'android';
const en=t=>`<bdi class="en" dir="ltr">${t}</bdi>`;
const LAST=[['save','افتح التطبيق من أيقونته الجديدة <strong>وأنت متصل بالإنترنت</strong>، وانتظر حتى يكتمل حفظ المصحف (نحو ٣٤ ميغابايت).'],['plane','فعّل وضع الطيران وافتح التطبيق للتأكد. إن ظهرت لك صفحات المصحف فقد تم التثبيت.']];
const STEPS={
  ios:[['المتصفح سفاري',[['share',`اضغط زر المشاركة أسفل الشاشة. فإن لم تجده فاضغط النقاط الثلاث ⋯ ثم «مشاركة» ${en('Share')}.`],['add',`مرّر القائمة واختر «إضافة إلى الشاشة الرئيسية» ${en('Add to Home Screen')}.`],['toggle',`إن ظهر خيار «فتح كتطبيق ويب» ${en('Open as Web App')} فاتركه مفعّلًا، ثم اضغط «إضافة» ${en('Add')}.`],...LAST]]],
  android:[['المتصفح كروم',[['dots',`اضغط النقاط الثلاث أعلى الشاشة.`],['add',`اختر «التثبيت وإنشاء اختصار» ${en('Install and create shortcut')}. وفي الإصدارات الأقدم من كروم اسمه «إضافة إلى الشاشة الرئيسية» ${en('Add to Home screen')}.`],['install',`اختر «تثبيت» ${en('Install')}، ولا تختر ${en('Create shortcut')}، لأن الاختصار يفتح داخل المتصفح.`],...LAST]],
    ['متصفح سامسونج',[['menu','اضغط زر القائمة أسفل الشاشة.'],['add',`اختر «إضافة الصفحة إلى» ${en('Add page to')} ثم «الشاشة الرئيسية» ${en('Home screen')}.`],...LAST]]]};
function viewHelp(){
  const here=helpOS==='ios'?iOS:android,b=STEPS[helpOS].slice();if(samsung)b.reverse();
  const steps=l=>`<ol class="steps">${l.map(([i,t])=>`<li><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[i]}</svg><p>${t}</p></li>`).join('')}</ol>`;
  return`<button class="link" data-act="back">رجوع</button><h1 style="font-size:32px">تثبيت التطبيق على الهاتف</h1>
  ${standalone()?`<p class="note">التطبيق مثبّت على هذا الهاتف.</p><div id="net" class="net" style="margin:12px 0 20px"></div>`:`<p class="soft">بعد التثبيت يعمل كاملًا دون إنترنت، بصفحات المصحف وإنجازك.</p>`}
  <div class="os" role="group" aria-label="نوع الهاتف">${[['ios','آيفون'],['android','أندرويد']].map(([k,l])=>`<button data-act="os" data-os="${k}" aria-pressed="${helpOS===k}">${l}</button>`).join('')}</div>
  ${here&&!standalone()?`<p class="soft">تعرّفنا على هاتفك، وهذه خطواته.</p>`:''}
  ${inApp&&here?`<div class="note"><p>فتحتَ الرابط من داخل تطبيق آخر، والتثبيت لا يتم منه. انسخ الرابط وافتحه في ${helpOS==='ios'?'سفاري':'كروم'}.</p><button class="link" data-act="copy">نسخ الرابط</button></div>`:''}
  ${installEvt&&helpOS==='android'&&!standalone()?`<button class="gold" data-act="install">ثبّته الآن بضغطة</button><p class="soft" style="margin:10px 0">فإن لم ينجح فاتبع الخطوات:</p>`:here&&helpOS==='android'&&!standalone()&&!inApp?`<p class="note">ابقَ هنا نحو نصف دقيقة، فقد يظهر زر للتثبيت بضغطة واحدة. أو ثبّته الآن بهذه الخطوات:</p>`:''}
  ${b.map(([t,l],i)=>i?`<details><summary>${t}</summary>${steps(l)}</details>`:`<h2 class="br">${t}</h2>${steps(l)}`).join('')}
  <section class="sec"><h2>تنبيهات</h2>${helpOS==='ios'
    ?`<p>ابدأ ختمتك من داخل التطبيق المثبّت، لأن الآيفون يحفظ إنجازه منفصلًا عن سفاري. وإن بدأت في سفاري فانقل إنجازك من «إنجازي» بنسخ الرمز ثم استعادته داخل التطبيق.</p><p>حذف الأيقونة من الشاشة الرئيسية يحذف الإنجاز معها، فانسخ الرمز قبل ذلك.</p>`
    :`<p>لا تمسح «بيانات المواقع» من إعدادات المتصفح، فإن مسحها يحذف الإنجاز والمصحف المحفوظ. واحتفظ بنسخة من رمز إنجازك من «إنجازي».</p>`}
  <p>إن فتحت الرابط من واتساب أو غيره ولم تجد خيار التثبيت، فافتحه في ${helpOS==='ios'?'سفاري':'كروم'} مباشرة.</p>
  <button class="line" data-act="copy">نسخ الرابط لإرساله إلى غيرك</button></section>`;
}
let toastT;
function toast(msg,undo){
  const t=$('#toast');t.innerHTML=`<span>${esc(msg)}</span>${undo?'<button>تراجع</button>':''}`;t.hidden=false;
  if(undo)$('button',t).onclick=()=>{undo();t.hidden=true};
  clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,undo?7000:3500);
}
const undoable=()=>{const was=JSON.stringify(S);return()=>{S=JSON.parse(was);bind();save();render()}};
function finish(n){
  const u=undoable();setPos(n,len(n));
  if(!current()){tab='home';render();scrollTo(0,0);return}
  render();toast(`سُجّل إتمام الورد ${ar(n)}`,u);
}
const dlg=$('#dlg');
function ask(html,ok){
  delete dlg.dataset.w;dlg.innerHTML=`<form method="dialog">${html}</form>`;
  dlg.onclick=e=>{if(e.target===dlg||e.target.dataset.no!==undefined)dlg.close()};
  $('form',dlg).oninput=e=>{const f=$('#f-m',dlg);if(e.target.name==='plan'&&f&&(!f.value.trim()||isKind(f.value.trim())))f.value=KINDS[e.target.value].name;
    if(e.target.name==='when')dlg.dataset.w=1;
    if(e.target.name==='plan'&&$('#f-nl',dlg)){const fr=+e.target.value===FREE;$('#f-nl',dlg).textContent=fr?PGL:WRL;if(!dlg.dataset.w)$(`[name=when][value=${fr?'d':'n'}]`,dlg).checked=true}
    const x=$('#f-e',dlg);if(x)x.textContent=''};
  $('form',dlg).onsubmit=e=>{e.preventDefault();if(ok(dlg,e.submitter)!==false)dlg.close()};
  dlg.showModal();
}
const whenForm=d=>`<fieldset class="when2"><legend>متى تقرؤها؟</legend><label class="card"><input type="radio" name="when" value="n" ${d?'':'checked'}><span>قيام الليل<small>ما تقرؤه قبل منتصف الليل وبعده يُحسب لليلة نفسها</small></span></label><label class="card"><input type="radio" name="when" value="d" ${d?'checked':''}><span>في أي وقت<small>ليلًا أو نهارًا، دفعة واحدة أو على فترات طوال اليوم</small></span></label></fieldset>`;
const markForm=(name,c)=>`<label for="f-m">اسم الختمة</label><input id="f-m" maxlength="40" required value="${esc(name)}" placeholder="مثل: ختمة الفجر"><fieldset class="marks"><legend>العلامة</legend>${COLORS.map(([h,l],i)=>`<label style="--k:${h}"><input type="radio" name="mark" value="${i}" aria-label="${l}" ${i===c?'checked':''}>${ribbon}</label>`).join('')}</fieldset>`;
const WRL='رقم الورد الذي ستقرؤه الآن', PGL='رقم الصفحة التي ستقرؤها الآن';
const markOf=d=>({name:$('#f-m',d).value.trim()||'ختمة',color:+$('[name=mark]:checked',d).value});
// الرابط الأول للتطبيق كان داخل مجلد بهذا الاسم، ثم انتقل إلى رابط مستقل
const MOVED=/^\/khatma-bidaya-nihaya\//.test(location.pathname)&&/\.github\.io$/.test(location.hostname)?'https://khatmat.github.io/':'';
const decode=t=>{const m=String(t).trim().match(/^KH[12]\.([A-Za-z0-9+/=\s]+)$/),n=load(JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s/g,''))))));if(!n)throw 0;return n};
const encode=()=>'KH2.'+btoa(unescape(encodeURIComponent(JSON.stringify(S))));
const acts={
  begin(){const p=+$('[name=plan]:checked',app).value;S.list.push(newK({name:KINDS[p].name,plan:p,day:p===FREE,start:tonight(p===FREE)}));S.cur=S.list[S.list.length-1].id;bind();save();go('home');navigator.storage?.persist?.().catch(()=>{})},
  pick(b){S.cur=b.dataset.id;bind();save();render()},
  add(){const used=new Set(S.list.map(k=>k.color)),c=Math.max(0,COLORS.findIndex((_,i)=>!used.has(i))),plan=S.list.length?57:+($('[name=plan]:checked',app)?.value||57);
    ask(`<h2>ختمة جديدة</h2>${planPick(plan)}${markForm(KINDS[plan].name,c)}
    ${whenForm(plan===FREE)}
    <details><summary>بدأتُها من قبل</summary><div class="in"><label for="f-n" id="f-nl">${plan===FREE?PGL:WRL}</label><input id="f-n" type="number" inputmode="numeric" min="2">
    <label for="f-d">تاريخ أول قراءة (اختياري)</label><input id="f-d" type="date" max="${keyOf(new Date())}"></div></details><p class="soft" id="f-e" role="alert"></p>
    <button class="gold">ابدأ الختمة</button><button type="button" class="line" data-no>إلغاء</button>`,d=>{
      const p=+$('[name=plan]:checked',d).value,k=newK({...markOf(d),plan:p,day:$('[name=when]:checked',d).value==='d'}),t=tonight(k.day),raw=$('#f-n',d).value;
      let n=1,st=$('#f-d',d).value;
      if(raw){n=Math.round(+raw);const top=p===FREE?604:p;if(!(n>=2&&n<=top)){$('#f-e',d).textContent=`اكتب رقم ${p===FREE?'صفحة':'ورد'} بين ٢ و${ar(top)}.`;return false}}
      st=st?(k.day?st:add(st,1)):p===FREE?t:add(t,1-n);                          // مساء ذلك اليوم = ليلة الذي يليه
      if(diff(t,st)<0)st=t;
      k.start=st;const span=Math.max(1,diff(t,st));
      if(p===FREE){if(n>1)k.pos[1]=posAtPage(n)}else using(k,()=>{for(let i=1;i<n;i++){const x=add(st,Math.min(span-1,Math.floor((i-1)*span/(n-1))));k.done[i]={d:x};logAdd(x,len(i))}});
      S.list.push(k);S.cur=k.id;bind();save();go('home');navigator.storage?.persist?.().catch(()=>{})})},
  edit(){ask(`<h2>الاسم والعلامة</h2>${markForm(K.name,K.color)}${whenForm(K.day)}<button class="gold">حفظ</button><button type="button" class="line" data-no>إلغاء</button>`,d=>{Object.assign(K,markOf(d));retime($('[name=when]:checked',d).value==='d');save();render()})},
  del(){ask(`<h2>حذف «${esc(K.name)}»</h2><p>يُحذف تقدمها (${free()?ar(pct())+'٪':`${ar(doneCount())} من ${ar(K.plan)}`}) وختماتها السابقة من هذا الهاتف.</p><button class="gold">حذف الختمة</button><button type="button" class="line" data-no>إلغاء</button>`,()=>{
    const u=undoable(),n=K.name;S.list=S.list.filter(k=>k!==K);S.cur=null;bind();save();tab=S.list.length?tab:'home';render();scrollTo(0,0);toast(`حُذفت «${n}»`,u)})},
  read(b){openReader(+b.dataset.n,+b.dataset.p||0)},
  page(){ask(`<h2>حدّد موضعك</h2><label for="f-n">${PGL}</label><input id="f-n" type="number" inputmode="numeric" min="1" max="604" value="${ayPage.get(PL()[0].ay[posOf(1)])[0]}" required><p class="soft">يُحسب ما قبلها مقروءًا. يفيدك هذا إن قرأت من مصحف آخر.</p><p id="f-e" class="soft" role="alert"></p><button class="gold">حفظ الموضع</button><button type="button" class="line" data-no>إلغاء</button>`,d=>{
    const u=undoable();setPos(1,posAtPage(Math.round(+$('#f-n',d).value)));render();toast('سُجّل موضعك',u)})},
  help(){tab='help';try{history.replaceState(null,'','#install')}catch{}render();scrollTo(0,0)},
  back(){go('home')},
  move(){const u=MOVED+'#import='+encodeURIComponent(encode());ask(`<h2>انتقل التطبيق إلى رابط جديد</h2><p dir="ltr" style="text-align:center;font-weight:600">${new URL(MOVED).host}</p>
    <p>${iOS?'على الآيفون: انسخ الرمز، ثم افتح الرابط الجديد وثبّت التطبيق منه، ثم اختر «استعادة نسخة محفوظة» والصقه.':'اضغط الزر فيُفتح الرابط الجديد ومعه إنجازك. ثم ثبّت التطبيق من هناك، واحذف القديم.'}</p>
    ${iOS?`<button type="button" class="gold" data-act="mcopy">نسخ الرمز</button><a class="line btn" href="${MOVED}" target="_blank" rel="noopener">افتح الرابط الجديد</a>`:`<a class="gold btn" href="${esc(u)}" target="_blank" rel="noopener">انقل إنجازي وافتح الجديد</a><button type="button" class="line" data-act="mcopy">نسخ الرمز</button>`}
    <button type="button" class="line" data-no>لاحقًا</button>`,()=>{});$('[data-act=mcopy]',dlg).onclick=()=>{dlg.close();acts.backup()}},
  async check(b){
    if(!navigator.onLine)return toast('لا يوجد اتصال بالإنترنت');
    b.disabled=true;b.textContent='يبحث…';const x=await update.check(true);b.disabled=false;b.textContent='البحث عن تحديث';
    if(x==='latest')toast('لديك أحدث نسخة');else if(x==='new'){if(update.reg.waiting)update.show();toast('وُجد تحديث، ويظهر زره أعلى التطبيق بعد لحظات')}else toast('تعذّر البحث الآن. حاول بعد قليل')},
  os(b){helpOS=b.dataset.os;render()},
  async copy(){const u=location.href.split('#')[0]+'#install';try{await navigator.clipboard.writeText(u);toast('نُسخ الرابط')}catch{ask(`<h2>الرابط</h2><input id="f-c" readonly dir="ltr" value="${esc(u)}"><button class="gold">إغلاق</button>`,()=>{});$('#f-c').select()}},
  finish(b){finish(+b.dataset.n)},
  toggle(b){const n=+b.dataset.n;if(!isDone(n))return finish(n);const u=undoable();setPos(n,0);render();toast(`أُلغي إتمام الورد ${ar(n)}`,u)},
  table(){go('table')},
  jump(){$('#n'+current())?.scrollIntoView({block:'center',behavior:'smooth'})},
  async install(){const e=installEvt;if(!e)return;installEvt=null;try{e.prompt();await e.userChoice}catch{}render()},
  async backup(){const c=encode();try{await navigator.clipboard.writeText(c);toast('نُسخ الرمز')}catch{ask(`<h2>رمز النسخة</h2><textarea id="f-c" rows="6" readonly dir="ltr">${esc(c)}</textarea><button class="gold">إغلاق</button>`,()=>{});$('#f-c').select()}},
  restore(){ask(`<h2>استعادة نسخة</h2><label for="f-c">الصق الرمز هنا. سيحل محل الإنجاز المسجل على هذا الهاتف.</label><textarea id="f-c" rows="5" dir="ltr" required></textarea><p id="f-e" class="soft"></p><button class="gold">استعادة</button><button type="button" class="line" data-no>إلغاء</button>`,d=>{
    try{S=decode($('#f-c',d).value);bind();save();tab='home';render();toast('استُعيد إنجازك')}
    catch{$('#f-e',d).textContent='الرمز غير صحيح أو ناقص. انسخه كاملًا من بدايته KH2.';return false}})},
  reset(){const full=!current();ask(`<h2>${full?'ختمة جديدة':'إعادة الختمة من أولها'}</h2><p>${full?'يُحفظ ملخص هذه الختمة في «ختمات سابقة»، وتبدأ من أولها.':`${free()?`قرأت ${ar(pct())}٪ من القرآن.`:`أتممت ${ar(doneCount())} من ${cnt(K.plan,'','','أوراد','وردًا')}.`} يُحفظ ملخصها في «ختمات سابقة»، ويُمحى تقدمها وتبدأ من أولها.`}</p>${planPick(K.plan)}<button class="gold">إعادة الختمة</button><button type="button" class="line" data-no>إلغاء</button>`,d=>{
    const p=+$('[name=plan]:checked',d).value,e=lastRead(),q=sums();if(e)K.history.push({ay:q.ay,start:K.start,end:e,total:diff(e,K.start)+1,done:doneCount(),nights:q.nights,best:q.best,plan:K.plan});
    if(isKind(K.name))K.name=KINDS[p].name;
    Object.assign(K,{plan:p,start:tonight(),done:{},pos:{},log:{}});save();tab='home';render();scrollTo(0,0)})}
};
function go(t){if(tab==='help'&&t!=='help')try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  tab=t;render();scrollTo(0,0)}
addEventListener('hashchange',()=>{if(location.hash.startsWith('#import='))return location.reload();if(location.hash==='#install'&&tab!=='help'&&rd.hidden)acts.help()});
app.addEventListener('change',e=>{if(e.target.name==='plan'&&!K.start){K.plan=+e.target.value;K.day=free();$('#s-m').innerHTML=mihrab();$('#s-h').innerHTML=hadith(K.plan);$('#s-i').textContent=intro();$('#s-b').textContent=beginT()}});
app.addEventListener('submit',e=>{e.preventDefault();if(e.target.dataset.goto!==undefined)openReader(1,Math.max(1,Math.min(604,Math.round(+$('#g-p').value))))});
app.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)acts[b.dataset.act](b)});
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)go(b.dataset.tab)});

/* ---------- صفحات المصحف ---------- */
let PAGES=null;const ayPage=new Map();        // آية ← [أول صفحة، آخر صفحة]
const parsePages=a=>{PAGES=a;for(const o of a)for(const l of o.l)if(Array.isArray(l))for(const[k]of l){const[s,n]=k.split(':'),id=s*1000+ +n,x=ayPage.get(id);x?x[1]=o.p:ayPage.set(id,[o.p,o.p])}};
const pagesOf=n=>{const s=new Set();for(const k of PL()[n-1].ay){const r=ayPage.get(k);if(r)for(let p=r[0];p<=r[1];p++)s.add(p)}return[...s].sort((a,b)=>a-b)};
const fonts=new Map();
// نسخة المعاينة تجمع خطوط كل ٢٤ صفحة في ملف واحد (window.PACK)، والنسخة المثبّتة تقرأ ملف كل صفحة
const packs=new Map();
const fontSrc=async p=>{
  if(!window.PACK)return`url(${FONT(p)})`;
  const k=Math.ceil(p/24);
  if(!packs.has(k))packs.set(k,fetch(`f/k${pad(k)}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{packs.delete(k);throw e}));
  return Uint8Array.from(atob((await packs.get(k))[(p-1)%24]),c=>c.charCodeAt(0));
};
const loadFont=p=>{if(!fonts.has(p)){fonts.set(p,fontSrc(p).then(src=>new FontFace('q'+p,src).load()).then(x=>{document.fonts.add(x)}).catch(e=>{fonts.delete(p);throw e}))}return fonts.get(p)};
const suraG=s=>String.fromCharCode(s<=37?0xfb8c+s:0xfbd3+s-38);

const R={n:0,list:[],i:0,sel:0,since:0};
const rd=$('#reader'),rp=$('#r-pages'),rf=$('#r-foot');
const blank=p=>`<p class="ld">صفحة ${ar(p)}</p>`;
function openReader(n,at=0){
  Object.assign(R,{n,list:pagesOf(n),sel:0,i:-1});
  rd.hidden=false;rd.style.setProperty('--k',COLORS[K.color][0]);rd.classList.toggle('paper',S.paper);document.body.style.overflow='hidden';
  rp.innerHTML=R.list.map(p=>`<div class="pg" data-p="${p}">${blank(p)}</div>`).join('');
  const next=PL()[n-1].ay[posOf(n)>=len(n)?0:posOf(n)],i=Math.max(0,R.list.indexOf(at||ayPage.get(next)[0]));
  rp.style.scrollBehavior='auto';rp.children[i].scrollIntoView({inline:'center',block:'nearest'});
  show(i);rp.focus({preventScroll:true});wake(true);
  try{if(!history.state?.r)history.pushState({r:1},'')}catch{}
  if(!S.hint){S.hint=true;save();toast('قلب الصفحة يسجل ما قبلها، واضغط على آية لتضع علامتك عندها')}
}
function closeReader(back){
  if(rd.hidden)return;rd.hidden=true;document.body.style.overflow='';rp.innerHTML='';wake(false);
  if(!back&&history.state?.r)try{history.back()}catch{}
  render();
}
addEventListener('popstate',()=>closeReader(true));
// أقل مكث يُحسب قراءة: بحسب كلمات الورد في الصفحة، فالصفحة القصيرة لا يُنتظر فيها كالكاملة
function dwell(p){
  const set=new Set(PL()[R.n-1].ay);let w=0;
  for(const l of PAGES[p-1].l)if(Array.isArray(l))for(const[k,g]of l){const[a,b]=k.split(':');if(set.has(a*1000+ +b))w+=g.split(' ').length}
  return Math.max(1500,Math.min(8000,w*120));
}
// كم صفحة بين موضع القارئ المسجّل والصفحة المفتوحة (موجب: سبق موضعه)
const gap=()=>{const ay=PL()[R.n-1].ay,c=posOf(R.n);return isDone(R.n)?0:R.i-R.list.indexOf(ayPage.get(ay[c])[1])};
function show(i){
  const old=R.i,now=Date.now();
  if(i===old)return;
  // قلب الصفحة إلى التالية بعد مكث يسجل ما خُتم من آيات الصفحة السابقة
  if(old>=0&&i===old+1&&now-R.since>dwell(R.list[old])&&!isDone(R.n)){
    const p=R.list[old],ay=PL()[R.n-1].ay,c=posOf(R.n);let e=c;
    while(e<ay.length&&ayPage.get(ay[e])[1]<=p)e++;
    if(e>c&&e<ay.length&&ayPage.get(ay[c])[1]>=p){setPos(R.n,e)}
  }
  R.i=i;R.since=now;R.sel=0;
  for(const j of[i,i+1,i-1,i+2])if(R.list[j])draw(j);
  [...rp.children].forEach((el,j)=>{if(el.dataset.k&&Math.abs(j-i)>5){el.dataset.k='';el.innerHTML=blank(el.dataset.p)}});   // تخفيف الذاكرة
  marks();foot();
}
let sizeKey='';
function dims(){const w=rp.clientWidth,h=rp.clientHeight;return{w:Math.min(w-20,620),h}}
async function draw(j){
  const el=rp.children[j],p=R.list[j],d=dims(),key=d.w+'x'+d.h;if(!el||el.dataset.k===key)return;
  try{await Promise.all([loadFont(p),document.fonts.load('20px Sura','\ufc20')])}
  catch{if(el.isConnected){el.innerHTML='<div class="ld"><p>لم تُحفظ هذه الصفحة على هاتفك بعد.</p><button class="line">أعد المحاولة</button></div>';$('button',el).onclick=()=>{el.dataset.k='';draw(j)}}return}
  if(!el.isConnected||+el.dataset.p!==p)return;
  const o=PAGES[p-1],small=p<3,W=small?d.w*.74:d.w,fs=W/o.w*.985,rows=o.l.length;
  const lh=Math.max(fs*1.62,Math.min(fs*2.25,(d.h-34)/(small?11:rows)));
  let sura=0;for(let q=p-1;q>=0&&!sura;q--)for(const l of PAGES[q].l)if(Array.isArray(l)){sura=+l[0][0].split(':')[0];break}
  const h=o.l.map((l,i)=>{
    if(l===0){const g=sura===95||sura===97?'\ufb64\ufb65\ufb66':'\ufc21';return`<div class="bs" style="font-size:${W/(g.length>1?14.8:8.6)}px"><span>${g}</span></div>`}
    if(typeof l==='number'){sura=l;return`<div class="hd"><span style="font-size:${d.w/8.02}px">\ufc20</span><span style="font-size:${d.w/13.5}px">\ufb8c\u200a${suraG(l)}</span></div>`}
    sura=+l[l.length-1][0].split(':')[0];
    return`<div class="ln ${small||o.c.includes(i)?'c':''}">${l.map(([k,g])=>{const[s,a]=k.split(':');return g.split(' ').map(x=>`<span data-a="${s*1000+ +a}">${x}</span>`).join('')}).join('')}</div>`;
  }).join('');
  el.innerHTML=`<div class="t" aria-hidden="true" style="font-family:q${p};font-size:${fs}px;width:${d.w}px;--lh:${lh}px">${h}</div><div class="pn">${ar(p)}</div>`;
  el.dataset.k=key;marks(el);
}
// آخر آية بلغتها كل ختمة، لتظهر علاماتها على الصفحة
const lastMark=k=>using(k,()=>{const n=current(),i=n?posOf(n):0;if(i)return PL()[n-1].ay[i-1];const m=(n||K.plan+1)-1;return m?PL()[m-1].ay.at(-1):0});
function marks(only){
  const ay=PL()[R.n-1].ay,set=new Map(ay.map((k,i)=>[k,i])),c=posOf(R.n),all=isDone(R.n),mk=new Map();
  for(const k of S.list)if(k!==K){const m=lastMark(k);if(m)mk.set(m,k)}
  if(c&&!all)mk.set(ay[c-1],K);
  for(const el of only?[only]:rp.children){
    const end=new Map();
    for(const s of el.querySelectorAll('[data-a]')){
      const k=+s.dataset.a,i=set.get(k);
      s.className=i===undefined?'off':k===R.sel?'sel':i<c&&!all?'rd':'';s.style.removeProperty('--m');
      if(mk.has(k)&&ayPage.get(k)[1]===+el.dataset.p)end.set(k,s);
    }
    for(const[k,s]of end){s.classList.add('mk');s.style.setProperty('--m',COLORS[mk.get(k).color][0])}
  }
}
function foot(){
  const n=R.n,ay=PL()[n-1].ay,c=posOf(n),L=len(n),p=R.list[R.i],last=R.i===R.list.length-1;
  $('#r-bar').style.width=c/L*100+'%';
  const f=ay.find(k=>{const r=ayPage.get(k);return r[0]<=p&&r[1]>=p});
  $('#r-title').textContent=`سورة ${SURAHS[(f/1000|0)-1]}، صفحة ${ar(R.i+1)} من ${ar(R.list.length)}`;
  const num=(v,l)=>`<span class="num"><b>${ar(v)}</b><small>${l}</small></span>`, g=gap(), today=K.log[tonight()]||0;
  const who=`<p class="who" title="${esc(K.name)}">${ribbon}</p>`;
  if(R.sel){const x=ay.indexOf(R.sel)+1;
    rf.innerHTML=`<p>${nameOf(R.sel)}<small class="to">${free()?`المجموع حتى هنا ${ar(x)}`:`حتى هنا ${ar(x)}، ويبقى ${ar(L-x)}`}</small></p><span class="acts">${S.list.length>1?'<button class="line" data-r="other">ختمة أخرى</button>':''}<button class="gold" data-r="here">${ribbon}ضع العلامة</button></span>`}
  else if(isDone(n))rf.innerHTML=`<p class="who">${ribbon}<span>${esc(K.name)}<small>${free()?'أتممت الختمة':`أتممت الورد ${ar(n)}، ${nAya(L)}`}</small></span></p>${last&&current()?`<button class="gold" data-r="next">الورد ${ar(current())}</button>`:''}`;
  else if(g>10)rf.innerHTML=`<p>تتصفح دون احتساب<small class="to">موضعك صفحة ${ar(ayPage.get(ay[c])[0])}</small></p><button class="line back" data-r="back">ارجع إلى موضعي</button>`;
  else rf.innerHTML=`<div class="nums" role="status">${who}${free()?num(today,'آيات '+W().now)+num(c,'المجموع'):num(c,'آيات مقروءة')+num(L-c,'متبقية')}</div>${last?`<button class="gold" data-r="done">${free()?'أتممتُ الختمة':'أتممتُ الورد'}</button>`:g>0?'<button class="line back" data-r="upto">احسب ما قبلها</button>':''}`;
}
let scT;
rp.addEventListener('scroll',()=>{clearTimeout(scT);scT=setTimeout(()=>{if(rd.hidden)return;show(Math.max(0,Math.min(R.list.length-1,Math.round(Math.abs(rp.scrollLeft)/rp.clientWidth))))},90)},{passive:true});
rp.addEventListener('click',e=>{
  const s=e.target.closest('[data-a]');let k=0;
  if(s&&!s.classList.contains('off'))k=+s.dataset.a;
  R.sel=k===R.sel?0:k;marks();foot();
});
rf.addEventListener('click',e=>{
  const a=e.target.closest('[data-r]')?.dataset.r;if(!a)return;
  if(a==='here'){const n=R.n,u=undoable(),i=PL()[n-1].ay.indexOf(R.sel)+1;R.sel=0;setPos(n,i);
    if(isDone(n)){closeReader();if(current())toast(`سُجّل إتمام الورد ${ar(n)}`,u)}
    else{marks();foot();toast(`وُضعت علامة «${K.name}»`,()=>{u();marks();foot()})}}
  if(a==='upto'){const n=R.n,ay=PL()[n-1].ay,p=R.list[R.i],u=undoable();let e=posOf(n);while(e<ay.length&&ayPage.get(ay[e])[1]<p)e++;
    setPos(n,e);marks();foot();toast('حُسب ما قبل هذه الصفحة',()=>{u();marks();foot()})}
  if(a==='back'){const j=R.list.indexOf(ayPage.get(PL()[R.n-1].ay[posOf(R.n)])[0]);rp.style.scrollBehavior='auto';rp.children[j].scrollIntoView({inline:'center',block:'nearest'})}
  if(a==='other')placeOther(R.sel);
  if(a==='done'){const n=R.n;closeReader();finish(n)}
  if(a==='next'){const n=current();rp.innerHTML='';openReader(n)}
});
function placeOther(ayah){                    // تسجيل الآية نفسها في ختمة أخرى دون مغادرة الصفحة
  const L=S.list.filter(k=>k!==K).map(k=>({k,n:PLANS[k.plan].findIndex(w=>w.ay.includes(ayah))+1}));
  ask(`<h2>ضع العلامة في ختمة أخرى</h2><p class="soft">${nameOf(ayah)}</p>${L.map(({k,n})=>`<button class="line who" value="${k.id}" ${kc(k)} ${k.done[n]?'disabled':''}>${ribbon}<span>${esc(k.name)}<small>${k.done[n]?`أتممت فيها هذا الورد (${ar(n)})`:k.plan===FREE?'ختمة حرة':`في الورد ${ar(n)}`}</small></span></button>`).join('')}<button type="button" class="line" data-no>إلغاء</button>`,(d,b)=>{
    const x=L.find(o=>o.k.id===b?.value);if(!x)return;
    const u=undoable();using(x.k,()=>setPos(x.n,PL()[x.n-1].ay.indexOf(ayah)+1));
    R.sel=0;marks();foot();toast(`وُضعت علامة «${x.k.name}»`,()=>{u();marks();foot()})});
}
const turn=d=>{const t=rp.children[Math.max(0,Math.min(R.list.length-1,R.i+d))];rp.style.scrollBehavior='smooth';t?.scrollIntoView({inline:'center',block:'nearest'})};
addEventListener('keydown',e=>{if(rd.hidden||dlg.open)return;if(e.key==='ArrowLeft')turn(1),e.preventDefault();if(e.key==='ArrowRight')turn(-1),e.preventDefault();if(e.key==='Escape')closeReader()});
$('#r-close').onclick=()=>closeReader();
$('#r-paper').onclick=()=>{S.paper=!S.paper;save();rd.classList.toggle('paper',S.paper)};
addEventListener('resize',()=>{if(rd.hidden)return;const i=R.i;rp.style.scrollBehavior='auto';rp.children[i]?.scrollIntoView({inline:'center',block:'nearest'});for(const j of[i,i+1,i-1])if(R.list[j])draw(j)});
let lock=null;                               // إبقاء الشاشة مضاءة أثناء القراءة
async function wake(on){try{if(on&&!lock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null)}else if(!on&&lock){await lock.release();lock=null}}catch{lock=null}}
let shown=tonight();
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(!rd.hidden)wake(true);else if(tonight()!==shown){shown=tonight();render()}});

/* ---------- التحديثات: تُحمَّل النسخة الجديدة في الخلفية وتنتظر إذن المستخدم ---------- */
const VERSION=10, UPDATED='khatma-updated';
const update={
  reg:null, busy:false, last:0,
  watch(reg){
    this.reg=reg;this.last=Date.now();let had=!!navigator.serviceWorker.controller;
    const ready=w=>{if(w&&w.state==='installed'&&navigator.serviceWorker.controller)this.show()};
    ready(reg.waiting);
    const follow=w=>w&&w.addEventListener('statechange',()=>ready(w));
    follow(reg.installing);reg.addEventListener('updatefound',()=>follow(reg.installing));
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&(this.busy||(rd.hidden&&!dlg.open)))location.reload();had=true});
  },
  async check(force){                          // عند العودة إلى التطبيق أو عودة الاتصال، مرة كل نصف ساعة على الأكثر
    if(!this.reg||!navigator.onLine||(!force&&Date.now()-this.last<18e5))return;
    this.last=Date.now();try{await this.reg.update()}catch{return'fail'}
    return this.reg.installing||this.reg.waiting?'new':'latest';
  },
  async show(){
    let news='';try{const r=await fetch('news.json',{cache:'no-store'});if(r.ok)news=String((await r.json()).text||'').slice(0,140)}catch{}
    $('#upd-t').textContent=news||'تحسينات وإصلاحات';$('#upd').hidden=false;banner();
  },
  apply(){
    const w=this.reg?.waiting;$('#upd-go').disabled=true;$('#upd-go').textContent='يُحدَّث…';this.busy=true;
    try{localStorage.setItem(UPDATED,'1')}catch{}
    if(!w)return location.reload();
    w.postMessage('activate');setTimeout(()=>location.reload(),6000);
  }
};
$('#upd-go').onclick=()=>update.apply();
$('#upd-x').onclick=()=>{$('#upd').hidden=true;banner()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)update.check()});
addEventListener('online',()=>update.check());
setInterval(()=>{if(!document.hidden)update.check()},36e5);
try{if(localStorage.getItem(UPDATED)){localStorage.removeItem(UPDATED);setTimeout(()=>toast('حُدّث التطبيق، وإنجازك محفوظ كما هو'),600)}}catch{}

/* ---------- حفظ المصحف للعمل دون نت ---------- */
const offline={
  on:'serviceWorker'in navigator&&location.protocol.startsWith('http')&&window.top===window, have:0, state:'',
  draw(){
    const el=$('#net');if(!el)return;
    if(!this.on){el.textContent='هذه نسخة معاينة. التثبيت والعمل دون نت من الرابط المستقل بعد نشره.';return}
    if(this.have>=604){el.textContent='المصحف كاملًا محفوظ على هاتفك، ويعمل التطبيق دون نت.';return}
    if(this.state==='ios'){el.innerHTML='<p>للعمل دون نت ثبّت التطبيق على هاتفك وافتحه من أيقونته، فيُحفظ المصحف كاملًا تلقائيًا.</p>'+(tab==='help'?'':'<button class="link" data-act="help">طريقة التثبيت</button>');return}
    const pc=Math.floor(this.have/604*100);
    el.innerHTML=this.state==='wait'?`<p>المصحف غير محفوظ كاملًا (${ar(this.have)} من ${ar(604)} صفحات). حجمه نحو ${ar(34)} ميغابايت.</p><button class="link">احفظه الآن للعمل دون نت</button>`
      :`<p>يُحفظ المصحف على هاتفك للعمل دون نت: ${ar(pc)}٪</p><div class="bar"><i style="width:${pc}%"></i></div>`;
    const b=$('button',el);if(b)b.onclick=()=>this.get();
  },
  async start(){
    if(!this.on)return;
    try{update.watch(await navigator.serviceWorker.register('sw.js'))}catch{this.on=false;return this.draw()}
    try{const c=await caches.open(CACHE);this.have=(await c.keys()).length}catch{this.on=false;return this.draw()}
    if(this.have>=604)return this.draw();
    if(iOS&&!standalone()){this.state='ios';return this.draw()}
    if(navigator.connection?.saveData){this.state='wait';return this.draw()}
    this.get();
  },
  async get(){
    this.state='';const c=await caches.open(CACHE),got=new Set((await c.keys()).map(r=>r.url));
    const c0=current()||1,first=K.start?pagesOf(c0):[],q=[...new Set([...first,...Array.from({length:604},(_,i)=>i+1)])].filter(p=>!got.has(new URL(FONT(p),location.href).href));
    this.have=604-q.length;this.draw();let fail=0;
    const work=async()=>{while(q.length&&fail<6){const p=q.shift();try{const r=await fetch(FONT(p));if(!r.ok)throw 0;await c.put(FONT(p),r);this.have++;if(this.have%6===0||this.have>=604)this.draw()}catch{fail++;q.push(p)}}};
    await Promise.all([1,2,3,4].map(work));
    if(this.have<604){this.state='wait'}this.draw();
  }
};
addEventListener('online',()=>{if(offline.on&&offline.state==='wait'&&!navigator.connection?.saveData)offline.get()});

/* ---------- التشغيل ---------- */
(async()=>{
  try{const r=await fetch('data/pages.json');if(!r.ok)throw 0;parsePages(await r.json())}
  catch{app.innerHTML='<div class="start"><h1>ختمة البداية والنهاية</h1><p>تعذّر تحميل المصحف. اتصل بالإنترنت أول مرة ثم أعد المحاولة.</p><button class="gold" onclick="location.reload()">أعد المحاولة</button></div>';return}
  if(MOVED&&!S.list.length&&navigator.onLine)return location.replace(MOVED+(location.hash==='#install'?'#install':''));
  if(location.hash==='#install')tab='help';
  const imp=location.hash.match(/^#import=(.+)$/);
  if(imp)try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  render();offline.start();
  if(imp)try{
    const n=decode(decodeURIComponent(imp[1])),x=n.list.length;
    ask(`<h2>نقل إنجازك</h2><p>${n.list.map(k=>`${esc(k.name)}: ${using(k,()=>free()?ar(pct())+'٪':`${ar(doneCount())} من ${ar(k.plan)}`)}`).join('<br>')}</p>${S.list.length?'<p class="soft">سيحل محل الإنجاز المسجل هنا الآن.</p>':''}<button class="gold">${x>1?'انقل الختمات':'انقل الختمة'}</button><button type="button" class="line" data-no>إلغاء</button>`,()=>{S=n;bind();save();tab='home';render();scrollTo(0,0);toast('نُقل إنجازك كاملًا');navigator.storage?.persist?.().catch(()=>{})});
  }catch{toast('تعذّر نقل الإنجاز من الرابط. استعمل نسخ الرمز ثم الاستعادة')}
})();
