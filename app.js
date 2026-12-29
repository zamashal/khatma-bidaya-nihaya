'use strict';
/* ختمة البداية والنهاية — كل البيانات تُحفظ على الهاتف في localStorage تحت المفتاح KEY */
const APP='ختمة البداية والنهاية', KEY='khatma-bidaya-nihaya-v2', OLD='tahajjud-khatma-v1', CACHE='mushaf-v3', PREV='mushaf-v2', MB=48, FONT=p=>`f/p${String(p).padStart(3,'0')}${p===254?'-2':''}.woff2`;      // ملفات رسم المصحف كما نشرها أصحابها دون أي تعديل، وبصماتها في data/mushaf-sha256.txt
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
const nAyat=n=>cnt(n,'آية واحدة','آيتين','آيات','آية');
const bi=x=>(/^[٠-٩]/.test(x)?'بـ':'ب')+x;                    // «بليلتين» و«بـ٣ ليالٍ»
const nPg=n=>cnt(n,'صفحة واحدة','صفحتان','صفحات','صفحة'), nPgs=n=>cnt(n,'صفحة واحدة','صفحتين','صفحات','صفحة');

/* ---------- الليلة من الظهر إلى الظهر، وتُنسب إلى اليوم الذي يليها (ليلة السبت مساء الجمعة). وختمة النهار يومها من الثالثة فجرًا ---------- */
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const tonight=(day=K.day)=>{const d=new Date(),h=d.getHours();if(day){if(h<3)d.setDate(d.getDate()-1)}else if(h>=12)d.setDate(d.getDate()+1);return keyOf(d)};
const utc=k=>{const[y,m,d]=k.split('-').map(Number);return Date.UTC(y,m-1,d)};
const diff=(a,b)=>Math.round((utc(a)-utc(b))/864e5);
const add=(k,n)=>new Date(utc(k)+n*864e5).toISOString().slice(0,10);
const fmt=(k,o)=>new Intl.DateTimeFormat('ar-EG',{timeZone:'UTC',...o}).format(utc(k));
const layla=k=>W().lbl+fmt(k,{weekday:'long'});
const laylaD=k=>`${layla(k)} ${fmt(k,{day:'numeric',month:'long',...(k.slice(0,4)===tonight().slice(0,4)?{}:{year:'numeric'})})}`;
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
function retime(d){                           // تغيير وقت القراءة ينقل التواريخ المسجلة إلى حسابه، والرجوع يعيدها بالمقدار نفسه
  if(d===K.day)return;const back=K.sh!==undefined,x=back?-K.sh:diff(tonight(d),tonight(K.day)),t=tonight(d),mv=k=>{const n=add(k,x);return n>t?t:n};
  K.day=d;if(back)delete K.sh;else K.sh=x;if(!x)return;
  if(K.goal?.end)K.goal.end=add(K.goal.end,x);
  K.start=mv(K.start);for(const n in K.done)K.done[n].d=mv(K.done[n].d);
  const log={};for(const a in K.log)log[mv(a)]=(log[mv(a)]||0)+K.log[a];K.log=log;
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
const FREE=1; // الختمة المرتبة (كان اسمها الحرة): ورد واحد هو المصحف كله على ترتيبه، بهدف يومي اختياري
KINDS[FREE]={name:'ختمة مرتبة'};
const ORDER=[57,30,6,FREE], isKind=n=>ORDER.some(p=>KINDS[p].name===n);
const hadith=p=>!KINDS[p].h?'':`<p class="soft">${KINDS[p].who}</p><blockquote class="hadith">${KINDS[p].h}</blockquote><p class="soft">${KINDS[p].src}</p>`;
const SHORT=PLANS[57].flatMap((w,i)=>w.ay.length<100?[i+1]:[]);      // أوراد تكتمل مئتها بالفاتحة
const short=n=>K.plan===57&&SHORT.includes(n);
const avgA=p=>Math.round(6236/p), avgP=p=>Math.round(604/p);
const ORD=[0];for(const n of AYAHS)ORD.push(ORD[ORD.length-1]+n);       // رتبة الآية في المصحف
const rank=k=>ORD[(k/1000|0)-1]+k%1000-1;
const JUZ=[1001,2142,2253,3093,4024,4148,5082,6111,7088,8041,9093,11006,12053,15001,17001,18075,21001,23001,25021,27056,29046,33031,36028,39032,41047,46001,51031,58001,67001,78001].map(rank);
const juzOf=k=>JUZ.filter(j=>j<=rank(k)).length;
const nameOf=k=>`${SURAHS[(k/1000|0)-1]} ${ar(k%1000)}`;

/* ---------- الحالة: عدة ختمات، لكل منها اسم وعلامة ونوع وتقدم مستقل. K هي الختمة المفتوحة ---------- */
const COLORS=[['#e0b85c','ذهبي'],['#5cc7ba','فيروزي'],['#ee8fa0','وردي'],['#86b6f2','أزرق'],['#f09a5f','برتقالي'],['#bfa2ec','بنفسجي']];
const newK=o=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:'ختمة التهجد',color:0,plan:57,day:false,start:null,done:{},pos:{},log:{},history:[],...o});
const TAB=3;                                   // إصدار البيانات: في ٢ نُقل وقف البقرة ١٩٠ إلى ١٨٩ في ختمتي ٥٧ و٣٠، وفي ٣ صارت «ختمة حرة» «ختمة مرتبة»
const moved=(plan,n,p)=>{const w={57:[3,56],30:[2,99]}[plan];return !w||!(p>0)?p:+n===w[0]?(p>=w[1]?p-1:p):+n===w[0]+1?p+1:p};
const fresh=()=>({v:2,t:TAB,cur:null,list:[],paper:false,hint:false});
let S=fresh(), K=newK({name:KINDS[57].name}), canSave=true;
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x), own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),
  day=x=>typeof x==='string'&&/^20[2-9]\d-\d\d-\d\d$/.test(x)&&add(x,0)===x, int=(x,max=1e6)=>{x=Math.floor(+x);return x>0&&x<=max?x:0};
function clean(k,t){                            // لا يُقبل من نسخة محفوظة إلا ما صحّ شكله
  if(!obj(k)||!day(k.start)||!obj(k.done)||!obj(k.pos)||!own(SPLIT,String(k.plan||57)))return null;
  const o=newK({name:String(k.name||'ختمة التهجد').slice(0,40),color:Number.isInteger(k.color)&&COLORS[k.color]?k.color:0,plan:+(k.plan||57),day:!!k.day,start:k.start});
  if(typeof k.id==='string'&&/^[a-z0-9]{4,20}$/.test(k.id))o.id=k.id;
  if([-1,0,1].includes(k.sh))o.sh=k.sh;
  if(!(t>=3)&&o.plan===FREE&&o.name==='ختمة حرة')o.name=KINDS[FREE].name;
  const g=k.goal;if(o.plan===FREE&&obj(g)&&int(g.n,604)){if(g.t==='p')o.goal={t:'p',n:int(g.n)};else if(g.t==='d'&&day(g.end))o.goal={t:'d',n:int(g.n),end:g.end}}
  const size=n=>PLANS[o.plan][n-1].ay.length, ward=n=>/^\d{1,2}$/.test(n)&&n>=1&&n<=o.plan;
  for(const n in k.done)if(ward(n)&&day(k.done[n]?.d)){o.done[n]={d:k.done[n].d};const p=int(t>=2?k.done[n].p:moved(o.plan,n,k.done[n].p),size(n)-1);if(p)o.done[n].p=p}
  for(const n in k.pos)if(ward(n)&&!o.done[n]){const p=int(t>=2?k.pos[n]:moved(o.plan,n,k.pos[n]),size(n)-1);if(p)o.pos[n]=p}
  for(const d in k.log||{})if(day(d)&&int(k.log[d],2e4))o.log[d]=int(k.log[d],2e4);
  o.history=(Array.isArray(k.history)?k.history:[]).filter(h=>obj(h)&&day(h.start)).map(h=>({start:h.start,end:day(h.end)?h.end:h.start,total:int(h.total),done:int(h.done),nights:int(h.nights),best:int(h.best),plan:own(SPLIT,String(h.plan))?+h.plan:57,ay:int(h.ay)}));
  return o;
}
function load(o){                             // يقبل صيغة الإصدار الأول (ختمة واحدة) والثاني
  if(!obj(o))return null;
  const ids=new Set(),list=(o.v===1?[o]:Array.isArray(o.list)?o.list.slice(0,60):[]).map(k=>clean(k,o.t)).filter(Boolean);
  for(const k of list){while(ids.has(k.id))k.id+='x';ids.add(k.id)}
  if(!list.length)return null;
  return{...fresh(),list,cur:list.some(k=>k.id===o.cur)?o.cur:list[0].id,paper:!!o.paper,hint:!!o.hint};
}
const bind=()=>{K=S.list.find(k=>k.id===S.cur)||S.list[0]||newK({name:KINDS[57].name});S.cur=S.list.length?K.id:null};
for(const key of[KEY,OLD]){try{const o=load(JSON.parse(localStorage.getItem(key)));if(o){S=o;break}}catch{}}
bind();
let raw=null;try{raw=localStorage.getItem(KEY)}catch{}
const save=()=>{
  dropUndo();
  try{raw=JSON.stringify(S);localStorage.setItem(KEY,raw);canSave=true}
  catch{if(canSave)setTimeout(()=>toast('تعذّر حفظ إنجازك على هذا المتصفح. لعلك في نافذة خاصة أو امتلأت الذاكرة'));canSave=false}
};
// التطبيق قد يكون مفتوحًا في مكانين (المتصفح والأيقونة). ما حُفظ في أحدهما يُقرأ في الآخر قبل أي حفظ جديد
function sync(){
  let now=null;try{now=localStorage.getItem(KEY)}catch{return}
  if(now===raw||!canSave)return;
  let o=null;try{o=now?load(JSON.parse(now)):fresh()}catch{}
  if(!o)return;
  raw=now;dropUndo();const cur=S.cur;S=o;if(S.list.some(k=>k.id===cur))S.cur=cur;const was=K.id;bind();
  if(!PAGES)return;
  if(!rd.hidden){if(K.id===was&&K.start){marks();foot()}else closeReader()}else if(!dlg.open)render();
}
addEventListener('storage',e=>{if(e.key===KEY||e.key===null)sync()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
addEventListener('pageshow',e=>{if(e.persisted)sync()});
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
// حذف قراءة: من اليوم الذي سُجّلت فيه، ثم مما قبله، فلا يزيد مجموع السجل على ما قُرئ
function logCut(k,x){
  for(const d of[k,...Object.keys(K.log).filter(d=>d!==k).sort().reverse()]){if(x<=0)return;const v=Math.min(x,K.log[d]||0);logAdd(d,-v);x-=v}
}
function setPos(n,i){                       // i = عدد ما قُرئ من آيات ورد الليلة n
  i=Math.max(0,Math.min(i,len(n)));const old=posOf(n),k=tonight();
  if(i===old&&!(i===len(n)&&!isDone(n)))return;
  if(i<old)logCut(isDone(n)?K.done[n].d:k,old-i);else logAdd(k,i-old);
  if(isDone(n)&&i<len(n))delete K.done[n];
  if(i===len(n)){K.done[n]=old&&old<i?{d:k,p:old}:{d:k};delete K.pos[n]}else if(i)K.pos[n]=i;else delete K.pos[n];
  save();
}
/* هدف الختمة المرتبة: {t:'p',n} صفحات ثابتة كل يوم فيتحرك موعد الختم، أو {t:'d',n,end} موعد ثابت فتُوزّع الصفحات الباقية على الأيام الباقية */
const pageOf=i=>i<6236?ayPage.get(PLANS[FREE][0].ay[i])[0]:605;      // صفحة أول آية لم تُقرأ
const share=(R,D)=>({q:Math.floor(R/D),x:R%D});                       // R صفحة على D يومًا: q في كل يوم، وفي x منها صفحة زائدة
function daily(){
  const g=K.goal;if(!free()||!g||!current())return null;
  const t=tonight(),pos=posOf(1),cur=pageOf(pos),p0=pageOf(Math.max(0,pos-(K.log[t]||0))),R=605-p0,left=g.t==='d'?diff(g.end,t)+1:0;
  if(g.t==='d'&&left<1)return{late:true,rest:605-cur};
  const n=Math.min(R,g.t==='p'?g.n:Math.ceil(R/left)),p1=p0+n-1,x=posAtPage(p1+1),to=x<0?6236:x,done=pos>=to,rest=605-cur;
  return{n,p0,p1,to,done,base:Math.max(0,pos-(K.log[t]||0)),pos,cur,rest,left,togo:done?0:p1-cur+1,extra:Math.max(0,cur-p1-1),
    next:!done?0:Math.min(rest,g.t==='p'?g.n:Math.ceil(rest/Math.max(1,left-1))),
    end:g.t==='d'?g.end:add(t,done?Math.ceil(rest/g.n):Math.ceil(R/g.n)-1)};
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

const planCard=(p,on)=>`<label class="card"><input type="radio" name="plan" value="${p}" ${on?'checked':''}><span><b>${KINDS[p].name}</b><small>${p===FREE?'من الفاتحة إلى الناس، على ترتيب المصحف، بهدف تحدده أو بلا هدف':`${cnt(p,'','','ليالٍ','ليلة')}، بمتوسط ${nAya(avgA(p))} ونحو ${nPg(avgP(p))}`}</small></span></label>`;
const planPick=on=>`<fieldset><legend>نوع الختمة</legend>${ORDER.map(p=>planCard(p,p===on)).join('')}</fieldset>`;
const intro=()=>free()?'تقرأ على ترتيب المصحف، وتتابع كل مرة من حيث وقفت':'تقرأ في كل ورد من بداية المصحف ومن نهايته حتى يلتقي الطرفان';
const beginT=()=>free()?'ابدأ الختمة المرتبة':'ابدأ من '+layla(tonight());
// حقلان متصلان: ما يُكتب في أحدهما يظهر مقابله في الآخر، والمكتوب آخرًا هو الهدف الثابت
const goalForm=(g,on,R=604)=>`<fieldset class="goal" data-r="${R}" data-m="${g?g.t:''}" ${on?'':'hidden'}><legend>الهدف (اختياري)</legend><div class="gf"><label>صفحات كل يوم<input type="number" inputmode="numeric" data-g="p" value="${g?.t==='p'?g.n:''}"></label><label>أيام الختم<input type="number" inputmode="numeric" data-g="d" value="${g?.t==='d'?g.n:''}"></label></div><p class="soft" role="status"></p></fieldset>`;
function goalOf(box){                           // {goal} أو {err} أو {} إن تُرك فارغًا
  const m=box.dataset.m,R=+box.dataset.r,v=m&&$(`[data-g=${m}]`,box).value.trim();if(!v)return m&&$(`[data-g=${m}]`,box).validity.badInput?{err:'اكتب عددًا صحيحًا.'}:{};
  const n=+v;if(!Number.isInteger(n)||n<1||n>R)return{err:m==='p'?`اكتب عدد صفحات بين ١ و${ar(R)}.`:`اكتب عدد أيام بين ١ و${ar(R)}، فأقل الورد صفحة في اليوم.`};
  return{goal:{t:m,n}};
}
function goalLive(box,from){
  if(!box)return;if(from)box.dataset.m=from;
  const R=+box.dataset.r,m=box.dataset.m,o=$('[role=status]',box),q=goalOf(box),other=m&&$(`[data-g=${m==='p'?'d':'p'}]`,box),dy=n=>cnt(n,'يوم واحد','يومين','أيام','يومًا');
  for(const i of box.querySelectorAll('[data-g]'))i.classList.toggle('calc',!!q.goal&&i.dataset.g!==m);
  if(!q.goal){if(other)other.value='';o.textContent=q.err||'اكتب في أحد الحقلين يظهر الآخر، أو اتركهما فارغين لتقرأ بلا هدف.';return}
  const n=q.goal.n,D=m==='p'?Math.ceil(R/n):n,end=fmt(add(tonight(true),D-1),{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  if(m==='p'){const z=R-(D-1)*n;other.value=D;o.innerHTML=`تختم في ${dy(D)}، ${end}${z<n&&D>1?`، وفي اليوم الأخير ${nPg(z)}`:''}.<br>الورد ثابت: إن فاتك يوم تأخر موعد الختم.`}
  else{const{q:a,x}=share(R,D);other.value=a;o.innerHTML=`${nPg(a)} كل يوم${x?`، و${ar(a+1)} في أول ${dy(x)}`:''}، وتختم ${end}.<br>الموعد ثابت: إن فاتك يوم زاد ورد الأيام الباقية.`}
}
const goalSet=(k,g)=>{if(!g)delete k.goal;else k.goal=g.t==='d'?{...g,end:add(tonight(k.day),g.n-1)}:g};
const goalT=g=>g.t==='p'?`${nPg(g.n)} كل ${W().each}`:`الختم في ${nLayin(g.n)}`;
function viewStart(){
  const inst=!standalone()?`${iOS&&offline.on?'<p class="note">ثبّت التطبيق أولًا ثم ابدأ من داخله، فالآيفون يحفظ إنجاز التطبيق المثبّت منفصلًا عن سفاري.</p>':''}<button class="line" data-act="help">كيف أثبّته على هاتفي؟</button>`:'';
  return`<div class="start"><h1>${APP}</h1><div class="mihrab" id="s-m" aria-hidden="true">${mihrab()}</div>
  <p class="soft" id="s-i">${intro()}</p>
  ${planPick(K.plan)}
  ${goalForm(null,free())}
  ${inst}<div class="go"><button class="gold" data-act="begin" id="s-b">${beginT()}</button>
  <button class="line" data-act="add">اسم آخر، أو بدأتُ من قبل</button>
  <button class="link" style="text-align:center" data-act="restore">استعادة نسخة محفوظة</button></div>
  ${offline.on?'<div id="net" class="net" style="margin:0"></div>':''}
  <div id="s-h">${hadith(K.plan)}</div></div>`;
}
const chips=()=>`<div class="chips" role="group" aria-label="الختمات">${S.list.map(k=>`<button data-act="pick" data-id="${k.id}" ${kc(k)} aria-pressed="${k===K}">${ribbon}<span>${esc(k.name)}</span><small>${k.plan===FREE?ar(using(k,pct))+'٪':`${ar(Object.keys(k.done).length)}/${ar(k.plan)}`}</small></button>`).join('')}<button data-act="add">+ ختمة</button></div>`;
function paceView(p){
  let h,s='';
  if(p.delta<0){const b=-p.delta;h=`متأخر ${nLayin(b)}`;
    s=K.plan===6?`يتأخر الختم عن موعده ${bi(nLayin(b))}.`:p.R>=2*b?`اقرأ وردين بدل ورد في ${nLayin(b)} تعد إلى موعدك.`:`اقرأ أكثر من ورد ${W().one} لتقترب من موعدك.`}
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
  <p class="soft">${nAya(L)}، ${nPg(pg)}${short(n)?'. وتتم المئة باحتساب الفاتحة':''}</p>
  ${i?`<div class="pos"><p>بلغتَ ${nameOf(w.ay[i-1])}، وبقي ${nAya(L-i)}</p><div class="bar"><i style="width:${i/L*100}%"></i></div></div>`:''}
  <div class="go"><button class="gold" data-act="read" data-n="${n}">${i?'تابع القراءة':p.now?'اقرأ الورد التالي':'اقرأ'}</button>
  <button class="line" data-act="finish" data-n="${n}">${p.now?'أتممتُ هذا الورد أيضًا':'أتممتُ الورد'}</button></div></section>
  ${paceView(p)}${canSave?'':'<p class="note">تعذّر الحفظ على هذا المتصفح. لعلك في نافذة خاصة.</p>'}<div id="net" class="net"></div>`;
}
function viewDaily(g){                         // ورد اليوم في الختمة المرتبة ذات الهدف
  const t=tonight(),i=g.pos,now=W().now,word=n=>n%100>=3&&n%100<=10?'صفحات':'صفحة';
  return`<div class="top"><h1>${APP}</h1><p class="soft">${esc(laylaD(t))}</p></div>${chips()}
  <section class="hero"><div><p>${g.done?`أتممت ورد ${now}`:`ورد ${now}`}</p><span class="n ${g.n>99?'s':''}">${ar(g.n)}</span><p class="soft">${g.n>1?`${word(g.n)}، من ${ar(g.p0)} إلى ${ar(g.p1)}`:`صفحة، وهي صفحة ${ar(g.p0)}`}</p></div>
  <button class="mihrab" data-act="table" aria-label="نجمة لكل جزء أتممته، افتح الفهرس">${mihrab()}</button></section>
  <section class="wird"><dl><div><dt>موضعك</dt><dd>${nameOf(PL()[0].ay[i])}</dd></div></dl>
  <p class="soft">صفحة ${ar(g.cur)}، الجزء ${ar(juzOf(PL()[0].ay[i]))}. قرأت ${ar(pct())}٪ من القرآن الكريم.</p>
  <div class="pos"><p>${g.done?(g.extra?`وزدت على وردك ${nPgs(g.extra)}`:`وردك التالي ${nPg(g.next)}`):`بقي من ورد ${now} ${nPg(g.togo)}`}</p><div class="bar"><i style="width:${g.done?100:(i-g.base)/(g.to-g.base)*100}%"></i></div></div>
  <div class="go"><button class="gold" data-act="read" data-n="1">${g.done?'اقرأ المزيد':i>g.base?'تابع القراءة':`اقرأ ورد ${now}`}</button>${g.done?'':`<button class="line" data-act="today">أتممتُ ورد ${now}</button>`}<button class="link" style="text-align:center" data-act="page">حدّد موضعي برقم الصفحة</button></div></section>
  <section class="pace"><h2>${goalT(K.goal)}</h2><p class="soft">${K.goal.t==='p'?'وردك ثابت، وموعد الختم يتبع قراءتك.':'موعدك ثابت، ووردك يتبع ما بقي من الأيام.'}</p>
  <dl class="when"><div><dt>${K.goal.t==='p'?'الختم المتوقع':'موعد الختم'}</dt><dd>${laylaD(g.end)}</dd></div><div><dt>الباقي</dt><dd>${nPg(g.rest)} في ${nLayin(diff(g.end,t)+(g.done?0:1))}</dd></div></dl><button class="line" data-act="goal">تعديل الهدف</button></section>
  ${canSave?'':'<p class="note">تعذّر الحفظ على هذا المتصفح. لعلك في نافذة خاصة.</p>'}<div id="net" class="net"></div>`;
}
function viewFree(){
  const g=daily();if(g&&!g.late)return viewDaily(g);
  const i=posOf(1),k=PL()[0].ay[i],pg=ayPage.get(k)[0],t=tonight(),got=Object.values(K.log).reduce((a,b)=>a+b,0),days=Math.max(1,diff(t,K.start)+(K.log[t]?1:0)),rate=got/days;
  return`<div class="top"><h1>${APP}</h1><p class="soft">${esc(laylaD(t))}</p></div>${chips()}
  <section class="hero"><div><p>${i?'تتابع من صفحة':'تبدأ من صفحة'}</p><span class="n ${pg>99?'s':''}">${ar(pg)}</span><p class="soft">من ${nPg(604)}</p></div>
  <button class="mihrab" data-act="table" aria-label="نجمة لكل جزء أتممته، افتح الفهرس">${mihrab()}</button></section>
  <section class="wird"><dl><div><dt>موضعك</dt><dd>${nameOf(k)}</dd></div></dl><p class="soft">الجزء ${ar(juzOf(k))}، وقرأت ${nAyat(i)} من ${ar(6236)} (${ar(pct())}٪)${K.log[t]?`، منها ${ar(K.log[t])} ${W().now}`:''}</p>
  <div class="pos"><div class="bar"><i style="width:${i/6236*100}%"></i></div></div>
  <div class="go"><button class="gold" data-act="read" data-n="1">${i?'تابع القراءة':'اقرأ'}</button><button class="line" data-act="page">حدّد موضعي برقم الصفحة</button></div></section>
  <section class="pace">${g?`<h2>مضى موعد الختم الذي حددته</h2><p class="soft">بقي ${nPg(g.rest)}. حدّد لها هدفًا جديدًا يناسبك.</p>`:got&&days>=3?`<h2>${nAya(Math.round(rate))} ${W().one}</h2><p class="soft">هذا متوسط قراءتك منذ بدأت، ولا موعد لهذه الختمة.</p><dl class="when"><div><dt>الختم بهذه الوتيرة</dt><dd>${laylaD(add(t,Math.ceil((6236-i)/rate)))}</dd></div><div><dt>${K.day?'أيام القراءة':'ليالي القراءة'}</dt><dd>${ar(Object.keys(K.log).length)} من ${ar(days)}</dd></div></dl>`
  :`<h2>لا موعد لهذه الختمة</h2><p class="soft">اقرأ ما شئت متى شئت. وبعد أيام من القراءة يظهر هنا متوسطك والموعد المتوقع لختمك.</p>`}<button class="line" data-act="goal">حدّد هدفًا يوميًا</button></section>
  ${canSave?'':'<p class="note">تعذّر الحفظ على هذا المتصفح. لعلك في نافذة خاصة.</p>'}<div id="net" class="net"></div>`;
}
function viewIndex(){                          // فهرس السور للختمة المرتبة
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
    return`<div class="row ${n===c?'now':''}" id="n${n}"><b>${ar(n)}</b><button class="open" data-act="read" data-n="${n}">${[w.a,w.b].filter(Boolean).join('، ')}<small>${nAya(len(n))}، ${nPg(pagesOf(n).length)}</small>${d?`<small>تمّت ${laylaD(d.d)}</small>`:q?`<small>قرأت ${nAyat(q)}</small>`:''}</button>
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
const step=n=>n>420?30:n>60?7:1;                 // الختمات الطويلة: مجموع كل أسبوع أو كل ٣٠ يومًا
const barsV=(q,from)=>{
  const st=step(q.N),v=[];for(let i=0;i<q.days.length;i+=st)v.push(q.days.slice(i,i+st).reduce((a,b)=>a+b,0));const max=Math.max(1,...v);
  return`${st>1?`<p class="soft">كل عمود مجموع ${st===7?'أسبوع':'٣٠ يومًا'}</p>`:''}<div class="bars" role="img" aria-label="عدد الآيات المقروءة، من ${dateD(from)} إلى ${dateD(add(from,q.N-1))}">${v.map(x=>`<i class="${x?'':free()?'e':'z'}" style="height:${x/max*100}%"></i>`).join('')}</div><div class="axis"><span>${dateD(from)}</span><span>${q.N>1?dateD(add(from,q.N-1)):''}</span></div>`};
function viewStats(){
  const q=sums(),D=doneCount();
  return`${chips()}<h1 style="font-size:32px">${esc(K.name)}</h1><div class="figs">${free()?fig(ar([...JUZ.slice(1),6236].filter(j=>q.ay>=j).length),`من ${ar(30)} جزءًا`):fig(`${ar(D)}`,`من ${cnt(K.plan,'','','أوراد','وردًا')}`)}${fig(ar(Math.floor(q.ay/6236*100))+'٪','من القرآن الكريم')}${fig(ar(q.ay),'آية مقروءة')}${fig(ar(q.best),K.day?'أطول تتابع بالأيام':'أطول تتابع بالليالي')}</div>
  <section class="sec" style="padding-top:0"><h2>آيات كل ${W().each}</h2>${q.N?barsV(q,K.start):''}<p class="soft">${free()&&q.N?(q.N===1?`قرأت في ${K.day?'يومك الأول':'ليلتك الأولى'}.`:`قرأت في ${ar(q.nights)} من ${nLayin(q.N)}.`):!q.N?'يظهر هنا ما قرأته.':q.missed?`${W().miss} ${nLay(q.missed)} من ${ar(q.N)}${step(q.N)===1?'، وهي المعلّمة بالأحمر':''}.`:W().none+'.'}</p></section>
  ${K.history.length?`<section class="sec"><h2>ختمات سابقة</h2>${histV()}</section>`:''}
  <section class="sec"><h2>العمل دون نت</h2><div id="net" class="net" style="margin:0"></div><button class="line" data-act="help">طريقة التثبيت على الهاتف</button></section>
  <section class="sec"><h2>نسخة احتياطية</h2><p class="soft">إنجازك في كل الختمات محفوظ على هذا الهاتف وحده. انسخ الرمز واحفظه إن أردت نقله إلى هاتف آخر.</p><div class="two"><button class="line" data-act="backup">نسخ الرمز</button><button class="line" data-act="restore">استعادة</button></div></section>
  ${offline.on?`<section class="sec"><h2>التحديثات</h2><p class="soft">النسخة ${ar(VERSION)}. يظهر إشعار أعلى التطبيق عند صدور نسخة جديدة وأنت متصل بالإنترنت.</p><button class="line" data-act="check">البحث عن تحديث</button></section>`:''}
  <section class="sec"><h2>المشكلات والمقترحات</h2><p class="soft">وجدت خطأ في صفحة أو مشكلة في التطبيق، أو عندك فكرة تنفع غيرك؟ اكتب لنا.</p><button class="line" data-act="mail">أبلغ عن مشكلة أو اقترح</button></section>
  <section class="sec"><h2>هذه الختمة</h2><p class="soft">${free()?`ختمة مرتبة من الفاتحة إلى الناس على ترتيب المصحف. ${K.goal?`الهدف: ${goalT(K.goal)}.`:'بلا هدف محدد.'}`:`${KINDS[K.plan].name}: ${cnt(K.plan,'','','أوراد','وردًا')}، بمتوسط ${nAya(avgA(K.plan))} في الورد`}</p>${K.plan===57?`<p class="soft">احتُسبت سورة الفاتحة ضمن المئة آية في الأوراد ${SHORT.map(ar).join(' و')}.</p>`:''}<div class="mid">${hadith(K.plan)}</div>${free()&&current()?`<button class="line" data-act="goal">${K.goal?'تعديل الهدف':'حدّد هدفًا يوميًا'}</button>`:''}<button class="line" data-act="edit">تغيير الاسم والعلامة والوقت</button><button class="line" data-act="reset">إعادة الختمة من أولها</button><button class="line red" data-act="del">حذف الختمة</button></section>`;
}
const histV=()=>K.history.slice().reverse().map(h=>`<div class="hist"><span>${dateD(h.start)}${h.done<h.plan?' <span class="soft">لم تكتمل</span>':''}</span><b>${h.done<h.plan?h.plan===FREE?ar(Math.floor(h.ay/6236*100))+'٪':`${ar(h.done)} من ${ar(h.plan)}`:nLay(h.total)}</b></div>`).join('');
function viewDone(){
  const q=sums(),e=lastDone(),total=diff(e,K.start)+1,aim=!free()||K.goal?.t==='d',d=free()?aim?diff(K.goal.end,e):0:K.plan-total;
  return`${chips()}<div class="done"><h1>تمّت الختمة</h1><div class="mihrab" aria-hidden="true">${mihrab(true)}</div>
  <p style="font-size:18px">أتممت «${esc(K.name)}» في ${nLayin(total)}${!aim?'':d>0?`، قبل موعدك ${bi(nLayin(d))}`:d<0?`، بعد موعدك ${bi(nLayin(-d))}`:'، على موعدك تمامًا'}.</p>
  <p class="soft">من ${laylaD(K.start)} إلى ${laylaD(e)}</p>
  <p class="hadith">اللهم اجعل القرآن الكريم ربيع قلوبنا ونور صدورنا</p>
  <div class="figs">${fig(ar(6236),'آية')}${fig(ar(q.nights),K.day?'يوم قراءة':'ليلة قراءة')}${fig(ar(q.best),K.day?'أطول تتابع بالأيام':'أطول تتابع بالليالي')}${fig(ar(q.max),'أكثر ما قرأت '+W().one)}</div>
  <div style="width:100%">${barsV(q,K.start)}</div><p class="soft">${free()?'':q.missed?`${W().miss} ${nLay(q.missed)}.`:W().none+'.'}</p>
  <button class="gold" data-act="reset">إعادة الختمة</button></div>
  ${K.history.length?`<section class="sec"><h2>ختمات سابقة</h2>${histV()}</section>`:''}`;
}
function render(){
  banner();
  $('#tabs').hidden=!K.start;document.body.style.setProperty('--k',COLORS[K.color][0]);
  if(tab==='help'){$('#tabs').hidden=!K.start;app.innerHTML=viewHelp();for(const b of $('#tabs').children)b.removeAttribute('aria-current');offline.draw();return}
  if(!K.start){app.innerHTML=viewStart();goalLive($('.goal',app));offline.draw();return}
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
const LAST=[['save','افتح التطبيق من أيقونته الجديدة <strong>وأنت متصل بالإنترنت</strong>، وانتظر حتى يكتمل حفظ المصحف (نحو ٤٨ ميغابايت).'],['plane','فعّل وضع الطيران وافتح التطبيق للتأكد. إن ظهرت لك صفحات المصحف فقد تم التثبيت.']];
const STEPS={
  ios:[['المتصفح سفاري',[['share',`اضغط زر المشاركة. فإن لم تجده فاضغط زر القائمة بجوار عنوان الموقع (⋯ أو ما يقابله) ثم «مشاركة» ${en('Share')}.`],['add',`مرّر القائمة واختر «إضافة إلى الشاشة الرئيسية» ${en('Add to Home Screen')}. فإن لم تجدها فمرّر إلى آخر القائمة واضغط «تعديل الإجراءات» ${en('Edit Actions')} وأضفها.`],['toggle',`إن ظهر خيار «فتح كتطبيق ويب» ${en('Open as Web App')} فاتركه مفعّلًا، ثم اضغط «إضافة» ${en('Add')}.`],...LAST]]],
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
  <button class="line" data-act="copy">نسخ الرابط لإرساله إلى غيرك</button><button class="line" data-act="mail">لم ينجح التثبيت؟ اكتب لنا</button></section>`;
}
let toastT;
function dropUndo(){const t=$('#toast');if(t&&t.dataset.u){t.hidden=true;delete t.dataset.u}}          // أي حفظ لاحق يُسقط «تراجع»، فلا يمحو ما بعده
function toast(msg,undo){
  const t=$('#toast');t.innerHTML=`<span>${esc(msg)}</span>${undo?'<button>تراجع</button>':''}`;t.hidden=false;
  if(undo){t.dataset.u=1;$('button',t).onclick=()=>{undo();t.hidden=true}}else delete t.dataset.u;
  clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,undo?7000:3500);
}
const undoable=()=>{const was=JSON.stringify(S);return()=>{S=JSON.parse(was);bind();save();render()}};
function finish(n){
  const u=undoable();setPos(n,len(n));
  if(!current()){tab='home';render();scrollTo(0,0);toast('سُجّل إتمام الختمة',u);return}
  render();toast(`سُجّل إتمام الورد ${ar(n)}`,u);
}
const dlg=$('#dlg');
function ask(html,ok){
  delete dlg.dataset.w;dlg.innerHTML=`<form method="dialog">${html}</form>`;
  const out=e=>{const q=dlg.getBoundingClientRect();return e.target===dlg&&(e.clientX<q.left||e.clientX>q.right||e.clientY<q.top||e.clientY>q.bottom)};let down=false;
  dlg.onpointerdown=e=>{down=out(e)};                        // لا تُغلق إلا إن بدأت اللمسة وانتهت خارجها
  dlg.onclick=e=>{if((down&&out(e))||e.target.dataset.no!==undefined)dlg.close()};
  dlg.setAttribute('aria-label',$('h2',dlg)?.textContent||'');
  $('form',dlg).addEventListener('invalid',e=>{const d=e.target.closest('details');if(d&&!d.open){d.open=true;setTimeout(()=>e.target.reportValidity())}},true);
  $('form',dlg).oninput=e=>{const f=$('#f-m',dlg);if(e.target.name==='plan'&&f&&(!f.value.trim()||isKind(f.value.trim())))f.value=KINDS[e.target.value].name;
    if(e.target.name==='when')dlg.dataset.w=1;
    const gb=$('.goal',dlg);if(gb){if(e.target.name==='plan')gb.hidden=+e.target.value!==FREE;if(e.target.id==='f-n'&&!gb.hidden){const v=Math.round(+e.target.value);gb.dataset.r=v>=2&&v<=604?605-v:604}
      if(e.target.dataset.g||e.target.name==='plan'||e.target.id==='f-n')goalLive(gb,e.target.dataset.g)}
    if(e.target.name==='plan'&&$('#f-nl',dlg)){const fr=+e.target.value===FREE;$('#f-nl',dlg).textContent=fr?PGL:WRL;if(!dlg.dataset.w)$(`[name=when][value=${fr?'d':'n'}]`,dlg).checked=true}
    const x=$('#f-e',dlg);if(x)x.textContent=''};
  $('form',dlg).onsubmit=e=>{e.preventDefault();if(ok(dlg,e.submitter)!==false)dlg.close()};
  goalLive($('.goal',dlg));dlg.showModal();
}
// يعيد false إن كان الهدف غير صحيح، ويضع المؤشر في حقله
const goalRead=root=>{const b=$('.goal',root);if(!b||b.hidden)return null;const q=goalOf(b);if(q.err){goalLive(b);$(`[data-g=${b.dataset.m}]`,b).focus();return false}return q.goal||null};
const whenForm=d=>`<fieldset class="when2"><legend>متى تقرؤها؟</legend><label class="card"><input type="radio" name="when" value="n" ${d?'':'checked'}><span>قيام الليل<small>ما تقرؤه قبل منتصف الليل وبعده يُحسب لليلة نفسها</small></span></label><label class="card"><input type="radio" name="when" value="d" ${d?'checked':''}><span>في أي وقت<small>ليلًا أو نهارًا، دفعة واحدة أو على فترات طوال اليوم</small></span></label></fieldset>`;
const markForm=(name,c)=>`<label for="f-m">اسم الختمة</label><input id="f-m" maxlength="40" required value="${esc(name)}" placeholder="مثل: ختمة الفجر"><fieldset class="marks"><legend>العلامة</legend>${COLORS.map(([h,l],i)=>`<label style="--k:${h}"><input type="radio" name="mark" value="${i}" aria-label="${l}" ${i===c?'checked':''}>${ribbon}</label>`).join('')}</fieldset>`;
const WRL='رقم الورد الذي ستقرؤه الآن', PGL='رقم الصفحة التي ستقرؤها الآن';
const markOf=d=>({name:$('#f-m',d).value.trim()||'ختمة',color:+$('[name=mark]:checked',d).value});
// الرابط الأول للتطبيق كان داخل مجلد بهذا الاسم، ثم انتقل إلى رابط مستقل
const MOVED=/^\/khatma-bidaya-nihaya\//.test(location.pathname)&&/\.github\.io$/.test(location.hostname)?'https://khatmat.github.io/':'';
const decode=t=>{const m=String(t).replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g,'').trim().match(/^KH[12]\.([A-Za-z0-9+/=\s]+)$/),n=load(JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s/g,''))))));if(!n)throw 0;return n};
function adopt(n,msg){
  const u=undoable(),was=S;
  try{S=n;bind();tab='home';render()}catch(e){S=was;bind();render();throw e}
  save();scrollTo(0,0);toast(msg,was.list.length?u:null);offline.begin();navigator.storage?.persist?.().catch(()=>{});
}
const encode=()=>'KH2.'+btoa(unescape(encodeURIComponent(JSON.stringify(S))));
const acts={
  begin(){const p=+$('[name=plan]:checked',app).value,g=goalRead(app);if(g===false)return;const k=newK({name:KINDS[p].name,plan:p,day:p===FREE,start:tonight(p===FREE)});goalSet(k,g);S.list.push(k);S.cur=k.id;bind();save();go('home');offline.begin();navigator.storage?.persist?.().catch(()=>{})},
  pick(b){S.cur=b.dataset.id;bind();save();render()},
  add(){const used=new Set(S.list.map(k=>k.color)),c=Math.max(0,COLORS.findIndex((_,i)=>!used.has(i))),plan=S.list.length?57:+($('[name=plan]:checked',app)?.value||57);
    ask(`<h2>ختمة جديدة</h2>${planPick(plan)}${goalForm(null,plan===FREE)}${markForm(KINDS[plan].name,c)}
    ${whenForm(plan===FREE)}
    <details><summary>بدأتُها من قبل</summary><div class="in"><label for="f-n" id="f-nl">${plan===FREE?PGL:WRL}</label><input id="f-n" type="number" inputmode="numeric">
    <label for="f-d">تاريخ أول قراءة (اختياري)</label><input id="f-d" type="date" max="${keyOf(new Date())}"></div></details><p class="soft" id="f-e" role="alert"></p>
    <button class="gold">ابدأ الختمة</button><button type="button" class="line" data-no>إلغاء</button>`,d=>{
      const p=+$('[name=plan]:checked',d).value,k=newK({...markOf(d),plan:p,day:$('[name=when]:checked',d).value==='d'}),t=tonight(k.day),raw=$('#f-n',d).value;
      let n=1,st=$('#f-d',d).value;
      if(raw){n=Math.round(+raw);const top=p===FREE?604:p;if(!(n>=2&&n<=top)){$('#f-e',d).textContent=`اكتب رقم ${p===FREE?'صفحة':'ورد'} بين ٢ و${ar(top)}.`;return false}}
      st=st?(k.day?st:add(st,1)):p===FREE?t:add(t,1-n);                          // مساء ذلك اليوم = ليلة الذي يليه
      const g=goalRead(d);if(g===false)return false;
      if(diff(t,st)<0)st=t;
      k.start=st;const span=Math.max(1,diff(t,st));
      if(p===FREE){if(n>1)k.pos[1]=posAtPage(n)}else using(k,()=>{for(let i=1;i<n;i++){const x=add(st,Math.min(span-1,Math.floor((i-1)*span/(n-1))));k.done[i]={d:x};logAdd(x,len(i))}});
      if(p===FREE)goalSet(k,g);
      S.list.push(k);S.cur=k.id;bind();save();go('home');offline.begin();navigator.storage?.persist?.().catch(()=>{})})},
  edit(){ask(`<h2>الاسم والعلامة</h2>${markForm(K.name,K.color)}${whenForm(K.day)}<button class="gold">حفظ</button><button type="button" class="line" data-no>إلغاء</button>`,d=>{Object.assign(K,markOf(d));retime($('[name=when]:checked',d).value==='d');save();render()})},
  del(){ask(`<h2>حذف «${esc(K.name)}»</h2><p>يُحذف تقدمها (${free()?ar(pct())+'٪':`${ar(doneCount())} من ${ar(K.plan)}`}) وختماتها السابقة من هذا الهاتف.</p><button class="gold">حذف الختمة</button><button type="button" class="line" data-no>إلغاء</button>`,()=>{
    const u=undoable(),n=K.name;S.list=S.list.filter(k=>k!==K);S.cur=null;bind();save();tab=S.list.length?tab:'home';render();scrollTo(0,0);toast(`حُذفت «${n}»`,u)})},
  read(b){openReader(+b.dataset.n,+b.dataset.p||0)},
  page(){ask(`<h2>حدّد موضعك</h2><label for="f-n">${PGL}</label><input id="f-n" type="number" inputmode="numeric" min="1" max="604" value="${ayPage.get(PL()[0].ay[posOf(1)])[0]}" required><p class="soft">يُحسب ما قبلها مقروءًا. يفيدك هذا إن قرأت من مصحف آخر.</p><p id="f-e" class="soft" role="alert"></p><button class="gold">حفظ الموضع</button><button type="button" class="line" data-no>إلغاء</button>`,d=>{
    const u=undoable();setPos(1,posAtPage(Math.round(+$('#f-n',d).value)));render();toast('سُجّل موضعك',u)})},
  goal(){const R=605-pageOf(posOf(1)-(K.log[tonight()]||0)),g=K.goal&&(K.goal.t==='p'?{t:'p',n:Math.min(R,K.goal.n)}:{t:'d',n:Math.min(R,Math.max(1,diff(K.goal.end,tonight())+1))});ask(`<h2>هدف القراءة</h2><p class="soft">الباقي من المصحف ${nPg(R)}${K.log[tonight()]?`، ومنها ما قرأته ${W().now}`:''}. تغيير الهدف لا يمس موضعك ولا سجلك.</p>${goalForm(g,true,R)}<button class="gold">حفظ الهدف</button>${K.goal?'<button class="line" value="none" formnovalidate>القراءة بلا هدف</button>':''}<button type="button" class="line" data-no>إلغاء</button>`,(d,b)=>{
    const u=undoable(),n=b?.value==='none'?null:goalRead(d);if(n===false)return false;goalSet(K,n);save();render();toast(n?'حُفظ الهدف':'أُزيل الهدف، وبقي موضعك وسجلك',u)})},
  today(){const g=daily();if(!g||g.late||g.done)return;const u=undoable();setPos(1,g.to);render();if(!current())scrollTo(0,0);toast(current()?`سُجّل إتمام ورد ${W().now}`:'سُجّل إتمام الختمة',u)},
  help(){tab='help';try{history.replaceState(null,'','#install')}catch{}render();scrollTo(0,0)},
  back(){go('home')},
  mail(){mail.open()},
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
  toggle(b){const n=+b.dataset.n;if(!isDone(n))return finish(n);const u=undoable(),p=K.done[n].p||0;setPos(n,p);render();toast(`أُلغي إتمام الورد ${ar(n)}${p?'، وبقي موضعك فيه':''}`,u)},
  table(){go('table')},
  jump(){$('#n'+current())?.scrollIntoView({block:'center',behavior:'smooth'})},
  async install(){const e=installEvt;if(!e)return;installEvt=null;try{e.prompt();await e.userChoice}catch{}render()},
  async backup(){const c=encode();try{await navigator.clipboard.writeText(c);toast('نُسخ الرمز')}catch{ask(`<h2>رمز النسخة</h2><textarea id="f-c" rows="6" readonly dir="ltr">${esc(c)}</textarea><button class="gold">إغلاق</button>`,()=>{});$('#f-c').select()}},
  restore(){ask(`<h2>استعادة نسخة</h2><label for="f-c">الصق الرمز هنا. سيحل محل الإنجاز المسجل على هذا الهاتف.</label><textarea id="f-c" rows="5" dir="ltr" required></textarea><p id="f-e" class="soft"></p><button class="gold">استعادة</button><button type="button" class="line" data-no>إلغاء</button>`,d=>{
    try{adopt(decode($('#f-c',d).value),'استُعيد إنجازك')}
    catch{$('#f-e',d).textContent='الرمز غير صحيح أو ناقص. انسخه كاملًا من بدايته KH2.';return false}})},
  reset(){const full=!current();ask(`<h2>${full?'ختمة جديدة':'إعادة الختمة من أولها'}</h2><p>${full?'يُحفظ ملخص هذه الختمة في «ختمات سابقة»، وتبدأ من أولها.':`${free()?`قرأت ${ar(pct())}٪ من القرآن.`:`أتممت ${ar(doneCount())} من ${cnt(K.plan,'','','أوراد','وردًا')}.`} يُحفظ ملخصها في «ختمات سابقة»، ويُمحى تقدمها وتبدأ من أولها.`}</p>${planPick(K.plan)}${goalForm(K.goal&&{t:K.goal.t,n:K.goal.n},free())}<button class="gold">إعادة الختمة</button><button type="button" class="line" data-no>إلغاء</button>`,d=>{
    const g=goalRead(d);if(g===false)return false;const p=+$('[name=plan]:checked',d).value,e=lastRead(),q=sums();if(e)K.history.push({ay:q.ay,start:K.start,end:e,total:diff(e,K.start)+1,done:doneCount(),nights:q.nights,best:q.best,plan:K.plan});
    if(isKind(K.name))K.name=KINDS[p].name;
    delete K.sh;if(p===FREE)K.day=true;else if(free())K.day=false;
    Object.assign(K,{plan:p,start:tonight(),done:{},pos:{},log:{}});goalSet(K,p===FREE?g:null);save();tab='home';render();scrollTo(0,0)})}
};
function go(t){if(tab==='help'&&t!=='help')try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  tab=t;render();scrollTo(0,0)}
addEventListener('hashchange',()=>{if(location.hash.startsWith('#import='))return location.reload();if(location.hash==='#install'&&tab!=='help'&&rd.hidden)acts.help()});
app.addEventListener('change',e=>{if(e.target.name==='plan'&&!K.start){K.plan=+e.target.value;K.day=free();$('#s-m').innerHTML=mihrab();$('#s-h').innerHTML=hadith(K.plan);$('#s-i').textContent=intro();$('#s-b').textContent=beginT();const g=$('.goal',app);g.hidden=!free();goalLive(g)}});
app.addEventListener('input',e=>{if(e.target.dataset.g)goalLive(e.target.closest('.goal'),e.target.dataset.g)});
app.addEventListener('submit',e=>{e.preventDefault();if(e.target.dataset.goto!==undefined)openReader(1,Math.max(1,Math.min(604,Math.round(+$('#g-p').value))))});
app.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const q=`[data-act="${b.dataset.act}"]`+['n','id','os'].map(k=>b.dataset[k]?`[data-${k}="${b.dataset[k]}"]`:'').join('');
  acts[b.dataset.act](b);if(!b.isConnected&&document.activeElement===document.body&&!dlg.open)$(q,app)?.focus({preventScroll:true})});      // إعادة التركيز بعد إعادة الرسم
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
    if(e>c&&e<ay.length&&ayPage.get(ay[c])[1]>=p){const was=daily();setPos(R.n,e);if(was&&!was.done&&daily()?.done)toast(`أتممت ورد ${W().now}`)}
  }
  R.i=i;R.since=now;R.sel=0;
  for(const j of[i,i+1,i-1,i+2])if(R.list[j])draw(j);
  [...rp.children].forEach((el,j)=>{if(el.dataset.k&&Math.abs(j-i)>5){el.dataset.k='';el.innerHTML=blank(el.dataset.p)}});   // تخفيف الذاكرة
  marks();foot();
}
function dims(){const w=rp.clientWidth,h=rp.clientHeight;return{w:Math.min(w-20,620),h}}
async function draw(j){
  const el=rp.children[j],p=R.list[j],d=dims(),key=d.w+'x'+d.h;if(!el||el.dataset.k===key)return;
  try{await Promise.all([loadFont(p),document.fonts.load('20px Sura','\ufc20')])}
  catch{if(el.isConnected){el.innerHTML='<div class="ld"><p>لم تُحفظ هذه الصفحة على هاتفك بعد.</p><button class="line">أعد المحاولة</button></div>';$('button',el).onclick=async()=>{el.dataset.k='';try{await(await caches.open(CACHE)).delete(FONT(p))}catch{}draw(j)}}return}
  if(!el.isConnected||+el.dataset.p!==p)return;
  const o=PAGES[p-1],small=p<3,W=small?d.w*.74:d.w,fs=W/o.w*.985,rows=o.l.length;
  const lh=Math.max(fs*1.62,Math.min(fs*2.25,(d.h-34)/(small?11:rows)));
  let sura=0;for(let q=p-1;q>=0&&!sura;q--)for(const l of PAGES[q].l)if(Array.isArray(l)){sura=+l[0][0].split(':')[0];break}
  const h=o.l.map((l,i)=>{
    if(l===0){const g=sura===95||sura===97?'\ufb64\ufb65\ufb66':'\ufc21';return`<div class="bs ${g.length>1?'b3':''}" style="font-size:${W/(g.length>1?14.8:8.6)}px"><span>${g}</span></div>`}
    if(typeof l==='number'){sura=l;return`<div class="hd"><span class="fr" style="font-size:${d.w/8.2}px">\ufc20</span><span style="font-size:${d.w/13.5}px">\ufb8c\u200a${suraG(l)}</span></div>`}
    sura=+l[l.length-1][0].split(':')[0];
    return`<div class="ln ${small||o.c.includes(i)?'c':''}">${l.map(([k,g])=>{const[s,a]=k.split(':');return g.split(' ').map(x=>`<span data-a="${s*1000+ +a}">${x}</span>`).join('')}).join('')}</div>`;
  }).join('');
  el.innerHTML=`<div class="t" role="img" aria-label="صفحة ${ar(p)} من المصحف" style="font-family:q${p};font-size:${fs}px;width:${d.w}px;--lh:${lh}px">${h}</div><div class="pn">${ar(p)}</div>`;
  el.dataset.k=key;marks(el);
}
// آخر آية بلغتها كل ختمة، لتظهر علاماتها على الصفحة
const lastMarks=k=>using(k,()=>{
  const l=Object.keys(k.pos).map(n=>PL()[n-1].ay[posOf(+n)-1]).filter(Boolean);if(l.length)return l;
  const m=(current()||k.plan+1)-1;return m&&isDone(m)?[PL()[m-1].ay[len(m)-1]]:[]});
function marks(only){
  const ay=PL()[R.n-1].ay,set=new Map(ay.map((k,i)=>[k,i])),c=posOf(R.n),all=isDone(R.n),mk=new Map();
  for(const k of S.list)if(k!==K)for(const m of lastMarks(k))mk.set(m,k);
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
  const num=(v,l)=>`<span class="num"><b>${ar(v)}</b><small>${l}</small></span>`, g=gap(), today=K.log[tonight()]||0, dq=daily(), dg=dq&&!dq.late?dq:null;
  const who=`<p class="who" title="${esc(K.name)}">${ribbon}</p>`;
  if(R.sel){const x=ay.indexOf(R.sel)+1;
    rf.innerHTML=`<p>${nameOf(R.sel)}<small class="to">${free()?`المجموع حتى هنا ${ar(x)}`:`حتى هنا ${ar(x)}، ويبقى ${ar(L-x)}`}</small></p><span class="acts">${S.list.length>1?'<button class="line" data-r="other">ختمة أخرى</button>':''}<button class="gold" data-r="here">${ribbon}ضع العلامة</button></span>`}
  else if(isDone(n))rf.innerHTML=`<p class="who">${ribbon}<span>${esc(K.name)}<small>${free()?'أتممت الختمة':`أتممت الورد ${ar(n)}، ${nAya(L)}`}</small></span></p>${last&&current()?`<button class="gold" data-r="next">الورد ${ar(current())}</button>`:''}`;
  else if(g>10)rf.innerHTML=`<p>تتصفح دون احتساب<small class="to">موضعك صفحة ${ar(ayPage.get(ay[c])[0])}</small></p><button class="line back" data-r="back">ارجع إلى موضعي</button>`;
  else if(dg&&!dg.done)rf.innerHTML=`<div class="nums" role="status">${who}${num(today,'آيات '+W().now)+num(dg.togo,`${dg.togo%100>=3&&dg.togo%100<=10?'صفحات':'صفحة'} باقية`)}</div>${p===dg.p1&&dg.p1<604?`<button class="gold" data-r="today">أتممتُ ورد ${W().now}</button>`:last?'<button class="gold" data-r="done">أتممتُ الختمة</button>':g>0?'<button class="line back" data-r="upto">احسب ما قبلها</button>':''}`;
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
  if(a==='here'){const n=R.n,u=undoable(),was=daily(),i=PL()[n-1].ay.indexOf(R.sel)+1;R.sel=0;setPos(n,i);
    if(isDone(n)){closeReader();toast(current()?`سُجّل إتمام الورد ${ar(n)}`:'سُجّل إتمام الختمة',u)}
    else{marks();foot();toast(was&&!was.done&&daily()?.done?`أتممت ورد ${W().now}`:`وُضعت علامة «${K.name}»`,()=>{u();marks();foot()})}}
  if(a==='upto'){const n=R.n,ay=PL()[n-1].ay,p=R.list[R.i],u=undoable();let e=posOf(n);while(e<ay.length&&ayPage.get(ay[e])[1]<p)e++;
    setPos(n,e);marks();foot();toast('حُسب ما قبل هذه الصفحة',()=>{u();marks();foot()})}
  if(a==='back'){const j=R.list.indexOf(ayPage.get(PL()[R.n-1].ay[posOf(R.n)])[0]);rp.style.scrollBehavior='auto';rp.children[j].scrollIntoView({inline:'center',block:'nearest'})}
  if(a==='other')placeOther(R.sel);
  if(a==='today'){closeReader();acts.today()}
  if(a==='done'){const n=R.n;closeReader();finish(n)}
  if(a==='next'){const n=current();rp.innerHTML='';openReader(n)}
});
function placeOther(ayah){                    // تسجيل الآية نفسها في ختمة أخرى دون مغادرة الصفحة
  const L=S.list.filter(k=>k!==K).map(k=>({k,n:PLANS[k.plan].findIndex(w=>w.ay.includes(ayah))+1}));
  ask(`<h2>ضع العلامة في ختمة أخرى</h2><p class="soft">${nameOf(ayah)}</p>${L.map(({k,n})=>`<button class="line who" value="${k.id}" ${kc(k)} ${k.done[n]?'disabled':''}>${ribbon}<span>${esc(k.name)}<small>${k.done[n]?`أتممت فيها هذا الورد (${ar(n)})`:using(k,()=>{const p=posOf(n);return(k.plan===FREE?KINDS[FREE].name:`في الورد ${ar(n)}`)+(p?`، موضعها الآن ${nameOf(PL()[n-1].ay[p-1])}`:'')})}</small></span></button>`).join('')}<button type="button" class="line" data-no>إلغاء</button>`,(d,b)=>{
    const x=L.find(o=>o.k.id===b?.value);if(!x)return;
    const u=undoable();using(x.k,()=>setPos(x.n,PL()[x.n-1].ay.indexOf(ayah)+1));
    R.sel=0;marks();foot();toast(`وُضعت علامة «${x.k.name}»${x.k.plan===FREE?'':` في الورد ${ar(x.n)}`}`,()=>{u();marks();foot()})});
}
const turn=d=>{const t=rp.children[Math.max(0,Math.min(R.list.length-1,R.i+d))];rp.style.scrollBehavior='smooth';t?.scrollIntoView({inline:'center',block:'nearest'})};
addEventListener('keydown',e=>{if(rd.hidden||dlg.open)return;if(e.key==='ArrowLeft')turn(1),e.preventDefault();if(e.key==='ArrowRight')turn(-1),e.preventDefault();if(e.key==='Escape')closeReader()});
$('#r-close').onclick=()=>closeReader();
$('#r-flag').onclick=()=>mail.open('page',R.list[R.i],R.sel);
$('#r-paper').onclick=()=>{S.paper=!S.paper;save();rd.classList.toggle('paper',S.paper)};
addEventListener('resize',()=>{if(rd.hidden)return;const i=R.i;rp.style.scrollBehavior='auto';rp.children[i]?.scrollIntoView({inline:'center',block:'nearest'});for(const j of[i,i+1,i-1])if(R.list[j])draw(j)});
let lock=null;                               // إبقاء الشاشة مضاءة أثناء القراءة
async function wake(on){try{if(on&&!lock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null);if(rd.hidden){const l=lock;lock=null;await l.release()}}else if(!on&&lock){await lock.release();lock=null}}catch{lock=null}}
let shown=tonight();
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(!rd.hidden)wake(true);else turnDay()});
function turnDay(){if(rd.hidden&&!dlg.open&&!document.hidden&&tonight()!==shown){shown=tonight();render()}}
setInterval(turnDay,3e4);

/* ---------- البلاغات والمقترحات: تصل بالبريد عبر Web3Forms. المفتاح عام بطبيعته ولا يتيح إلا الإرسال ---------- */
const mail={
  URL:'https://api.web3forms.com/submit', KEY:'529aa26f-9bc2-4f13-8448-f0bcb600a96f', BOX:'khatma-outbox', busy:false, draft:{},
  TYPES:[['bug','مشكلة في التطبيق'],['idea','اقتراح'],['page','خطأ في صفحة من المصحف']],
  box(){try{const b=JSON.parse(localStorage.getItem(this.BOX));return Array.isArray(b)?b:[]}catch{return[]}},
  keep(b){try{localStorage.setItem(this.BOX,JSON.stringify(b));return true}catch{return false}},
  device(){
    const u=navigator.userAgent,v=(re,n)=>{const m=u.match(re);return m?n+' '+m[1]:''};
    const os=iOS?v(/OS (\d+[_\d]*) like/,'iOS').replace(/_/g,'.')||'iPadOS':/Android/.test(u)?v(/Android ([\d.]+)/,'Android')||'Android':/Windows/.test(u)?'Windows':/Mac/.test(u)?'macOS':'Linux';
    const br=v(/SamsungBrowser\/(\d+)/,'Samsung')||v(/CriOS\/(\d+)/,'Chrome')||v(/FxiOS\/(\d+)/,'Firefox')||v(/Firefox\/(\d+)/,'Firefox')||v(/EdgA?\/(\d+)/,'Edge')||v(/Chrome\/(\d+)/,'Chrome')||v(/Version\/([\d.]+).*Safari/,'Safari')||'?';
    return`${os}, ${br}, ${innerWidth}×${innerHeight}${standalone()?', installed':''}`;
  },
  open(type,page,ayah){
    const d=this.draft,t=type||d.type||'bug',info=this.device();
    ask(`<h2>أبلغ أو اقترح</h2><fieldset><legend>نوع الرسالة</legend>${this.TYPES.map(([k,l])=>`<label class="card"><input type="radio" name="mt" value="${k}" ${k===t?'checked':''}><span>${l}</span></label>`).join('')}</fieldset>
      <div class="in" id="m-pw" ${t==='page'?'':'hidden'}><label for="m-p">رقم الصفحة</label><input id="m-p" type="number" inputmode="numeric" min="1" max="604" value="${page||d.page||''}" ${t==='page'?'':'disabled'}></div>
      <label for="m-t">رسالتك</label><textarea id="m-t" rows="3" maxlength="3000" required placeholder="اكتب ما حدث أو ما تقترحه">${esc(d.text||'')}</textarea>
      <label for="m-e">بريدك إن أردت ردًا (اختياري)</label><input id="m-e" type="email" dir="ltr" autocomplete="email" value="${esc(d.email||'')}">
      <p class="soft small">يُرفق مع رسالتك: النسخة ${ar(VERSION)}، <bdi dir="ltr">${esc(info)}</bdi>${ayah?`، ${nameOf(ayah)}`:''}. ولا يُرسل شيء من إنجازك. تصل الرسالة بالبريد عبر خدمة Web3Forms.</p>
      <p id="f-e" class="soft" role="alert"></p><button class="gold">إرسال</button><button type="button" class="line" data-no>إلغاء</button>`,x=>{
        const g=this.read(x);if(!g.text){$('#f-e',x).textContent='اكتب رسالتك أولًا.';return false}
        if(g.type==='page'&&!(g.page>=1&&g.page<=604)){$('#f-e',x).textContent='اكتب رقم الصفحة بين ١ و٦٠٤.';return false}
        const label=this.TYPES.find(q=>q[0]===g.type)[1],lines=[g.text,'','———',`النوع: ${label}`];
        if(g.type==='page')lines.push(`الصفحة: ${g.page}`);if(ayah)lines.push(`الآية: ${SURAHS[(ayah/1000|0)-1]} ${ayah%1000}`);
        lines.push(`النسخة: ${VERSION}`,`الجهاز: ${info}`,`كُتبت: ${new Date().toLocaleString('en-GB')}`);
        const m={subject:`ختمة: ${g.type==='page'?'خطأ في صفحة '+g.page:label}`,from_name:APP,message:lines.join('\n')};if(g.email)m.email=g.email;
        const b=this.box();b.push({m,n:0});if(!this.keep(b)){$('#f-e',x).textContent='تعذّر حفظ الرسالة على هذا المتصفح.';return false}
        this.draft={email:g.email};this.flush(true);
      });
    const sync=()=>{this.draft=this.read(dlg);$('#m-pw',dlg).hidden=$('#m-p',dlg).disabled=this.draft.type!=='page'};
    $('form',dlg).addEventListener('input',sync);
  },
  read:x=>({type:$('[name=mt]:checked',x).value,page:Math.round(+$('#m-p',x).value)||0,text:$('#m-t',x).value.trim(),email:$('#m-e',x).value.trim()}),
  async flush(say){                            // ما لم يُرسل يبقى محفوظًا ويُعاد إرساله عند عودة الاتصال
    if(this.busy||!this.box().length)return;
    if(!navigator.onLine){if(say)toast('حُفظت رسالتك، وتُرسل عند عودة الإنترنت');return}
    this.busy=true;let sent=0,left=false;
    while(this.box().length){
      const first=this.box()[0];let ok=false,bad=false;
      try{const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);
        const q=await fetch(this.URL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:this.KEY,...first.m}),signal:c.signal});clearTimeout(t);
        ok=q.ok&&(await q.json()).success===true;bad=q.status===400||q.status===422}catch{}
      const b=this.box();if(ok){b.shift();sent++;this.keep(b)}else{const f=b.shift();f.n++;if(bad&&f.m.email){f.m.message+='\nالبريد: '+f.m.email;delete f.m.email}b.push(f);this.keep(b);left=true;break}   // لا تُحذف رسالة لم تصل
    }
    this.busy=false;
    if(sent&&!left)toast('وصلت رسالتك، جزاك الله خيرًا');else if(left&&say)toast('تعذّر الإرسال الآن. رسالتك محفوظة ويُعاد إرسالها لاحقًا');
  }
};
addEventListener('online',()=>mail.flush());

/* ---------- التحديثات: تُحمَّل النسخة الجديدة في الخلفية وتنتظر إذن المستخدم ---------- */
const VERSION=18, UPDATED='khatma-updated';
const update={
  reg:null, busy:false, last:0,
  watch(reg){
    this.reg=reg;this.last=Date.now();let had=!!navigator.serviceWorker.controller;
    const ready=w=>{if(w&&w.state==='installed'&&reg.active&&reg.active!==w)this.show()};     // لا إشعار عند التثبيت الأول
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
    if(!w)return location.reload();
    try{localStorage.setItem(UPDATED,String(VERSION))}catch{}
    w.postMessage('activate');setTimeout(()=>location.reload(),6000);
  }
};
$('#upd-go').onclick=()=>update.apply();
$('#upd-x').onclick=()=>{$('#upd').hidden=true;banner()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)update.check()});
addEventListener('online',()=>update.check());
setInterval(()=>{if(!document.hidden)update.check()},36e5);
try{const v=+localStorage.getItem(UPDATED);localStorage.removeItem(UPDATED);if(v&&v<VERSION){setTimeout(()=>toast('حُدّث التطبيق، وإنجازك محفوظ كما هو'),600)}}catch{}

/* ---------- حفظ المصحف للعمل دون نت ---------- */
const sha=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
const offline={
  on:'serviceWorker'in navigator&&location.protocol.startsWith('http')&&window.top===window, have:0, state:'',
  draw(){
    const el=$('#net');if(!el)return;
    if(!this.on){el.textContent=window.top!==window?'هذه نسخة معاينة. التثبيت والعمل دون نت من khatmat.github.io':'هذا المتصفح لا يتيح العمل دون نت. افتح الرابط في كروم أو سفاري، خارج النافذة الخاصة.';return}
    if(this.have>=604){el.textContent='المصحف كاملًا محفوظ على هاتفك، ويعمل التطبيق دون نت.';return}
    if(this.state==='ios'){el.innerHTML=`<p class="${K.start?'note':''}">${K.start?'أنت الآن في المتصفح، وقد يحذف الآيفون إنجازك منه إن لم تفتحه أيامًا. ثبّت التطبيق وانقل إليه إنجازك من «إنجازي» بنسخ الرمز ثم الاستعادة.':'للعمل دون نت ثبّت التطبيق على هاتفك وافتحه من أيقونته، فيُحفظ المصحف كاملًا تلقائيًا.'}</p>`+(tab==='help'?'':'<button class="link" data-act="help">طريقة التثبيت</button>');return}
    if(this.state==='idle'){el.textContent=`يُحفظ المصحف على هاتفك (نحو ${ar(MB)} ميغابايت) بعد أن تبدأ ختمتك.`;return}
    const pc=Math.floor(this.have/604*100);
    const more=`<button class="link">حمّلها الآن</button>`;
    if(this.prev){el.innerHTML=this.state==='wait'?`<p>صفحات المصحف تُستبدل بملفاتها الأصلية (نحو ${ar(MB)} ميغابايت). القراءة دون نت باقية على هاتفك حتى يكتمل.</p>${more}`:`<p>تُحمَّل ملفات المصحف الأصلية: ${ar(pc)}٪. القراءة متاحة أثناء ذلك.</p><div class="bar"><i style="width:${pc}%"></i></div>`;const b=$('button',el);if(b)b.onclick=()=>this.get();return}
    el.innerHTML=this.state==='wait'?`<p>المصحف غير محفوظ كاملًا (${ar(this.have)} من ${ar(604)} صفحات). حجمه نحو ${ar(MB)} ميغابايت.</p><button class="link">احفظه الآن للعمل دون نت</button>`
      :`<p>يُحفظ المصحف على هاتفك للعمل دون نت: ${ar(pc)}٪</p><div class="bar"><i style="width:${pc}%"></i></div>`;
    const b=$('button',el);if(b)b.onclick=()=>this.get();
  },
  async start(){
    if(!this.on)return;
    try{update.watch(await navigator.serviceWorker.register('sw.js'))}catch{this.on=false;return this.draw()}
    try{const c=await caches.open(CACHE);const got=new Set((await c.keys()).map(r=>r.url));this.have=0;for(let p=1;p<=604;p++)if(got.has(new URL(FONT(p),location.href).href))this.have++;
      this.prev=this.have<604&&await caches.has(PREV)&&(await(await caches.open(PREV)).keys()).length>=600;if(this.have>=604)caches.delete(PREV)}catch{this.on=false;return this.draw()}
    if(this.have>=604)return this.draw();
    if(iOS&&!standalone()){this.state='ios';return this.draw()}
    if(navigator.connection?.saveData||(this.prev&&navigator.connection?.type==='cellular')){this.state='wait';return this.draw()}
    if(!K.start&&!standalone()){this.state='idle';return this.draw()}      // لا تنزيل كبير قبل أن يبدأ الزائر
    this.get();
  },
  begin(){if(this.on&&this.state==='idle')this.get()},
  async get(){
    this.state='';const c=await caches.open(CACHE),got=new Set((await c.keys()).map(r=>r.url));
    const c0=current()||1,first=K.start?pagesOf(c0):[],q=[...new Set([...first,...Array.from({length:604},(_,i)=>i+1)])].filter(p=>!got.has(new URL(FONT(p),location.href).href));
    this.have=604-q.length;this.draw();let fail=0,sums=new Map();
    try{sums=new Map((await(await fetch('data/mushaf-sha256.txt')).text()).trim().split('\n').map(l=>l.split('  ').reverse()))}catch{}
    const work=async()=>{while(q.length&&fail<6){const p=q.shift();try{const r=await fetch(FONT(p),{cache:'reload'});if(!r.ok)throw 0;if(sums.get(FONT(p))!==await sha(await r.clone().arrayBuffer()))throw 0;     // لا يُحفظ ملف تخالف بصمته بصمة الأصل
      await c.put(FONT(p),r);this.have++;if(this.have%6===0||this.have>=604)this.draw()}catch{fail++;q.push(p)}}};
    await Promise.all([1,2,3,4].map(work));
    if(this.have<604)this.state='wait';else{this.prev=false;caches.delete(PREV).catch(()=>{})}
    this.draw();
  }
};
addEventListener('online',()=>{if(offline.on&&offline.state==='wait'&&!navigator.connection?.saveData&&!(offline.prev&&navigator.connection?.type==='cellular'))offline.get()});

/* ---------- التشغيل ---------- */
(async()=>{
  try{const r=await fetch('data/pages.json');if(!r.ok)throw 0;parsePages(await r.json())}
  catch{app.innerHTML='<div class="start"><h1>ختمة البداية والنهاية</h1><p>تعذّر تحميل المصحف. اتصل بالإنترنت أول مرة ثم أعد المحاولة.</p><button class="gold" onclick="location.reload()">أعد المحاولة</button></div>';return}
  if(MOVED&&!S.list.length&&navigator.onLine)return location.replace(MOVED+(location.hash==='#install'?'#install':''));
  if(location.hash==='#install')tab='help';
  const imp=location.hash.match(/^#import=(.+)$/);
  if(imp)try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  if(!dlg.showModal){app.innerHTML=`<div class="start"><h1>${APP}</h1><p>يحتاج التطبيق إلى إصدار أحدث من نظام هاتفك أو متصفحك (آيفون: iOS 15.4 فأحدث).</p></div>`;return}
  try{render()}catch(e){                       // بيانات تالفة: لا يُمحى شيء دون إذن
    console.error(e);app.innerHTML=`<div class="start"><h1>${APP}</h1><p>تعذّر فتح إنجازك المحفوظ. انسخه وأرسله إلينا قبل أن تبدأ من جديد.</p><textarea id="x-r" rows="5" readonly dir="ltr" style="width:100%"></textarea><button class="line" id="x-n">ابدأ من جديد</button></div>`;
    $('#x-r').value=raw||'';$('#x-n').onclick=()=>{try{localStorage.setItem(KEY+'-broken',raw||'');localStorage.removeItem(KEY)}catch{}location.reload()};return}
  offline.start();mail.flush();
  if(imp)try{
    const n=decode(decodeURIComponent(imp[1])),x=n.list.length;
    ask(`<h2>نقل إنجازك</h2><p>${n.list.map(k=>`${esc(k.name)}: ${using(k,()=>free()?ar(pct())+'٪':`${ar(doneCount())} من ${ar(k.plan)}`)}`).join('<br>')}</p>${S.list.length?'<p class="soft">سيحل محل الإنجاز المسجل هنا الآن.</p>':''}<button class="gold">${x>1?'انقل الختمات':'انقل الختمة'}</button><button type="button" class="line" data-no>إلغاء</button>`,()=>adopt(n,'نُقل إنجازك كاملًا'));
  }catch{toast('تعذّر نقل الإنجاز من الرابط. استعمل نسخ الرمز ثم الاستعادة')}
})();
