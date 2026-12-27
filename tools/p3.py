import json,re
from schedule import T
from collections import Counter
P=json.load(open('plan6.json'))
assert P[2][0][-1]==[9,1,18] and P[3][0][0]==[9,19,129]
P[2][0].pop();P[3][0][0]=[9,1,129]
c=Counter((s,a) for A,B in P for s,x,y in A+B for a in range(x,y+1))
assert len(c)==6236 and set(c.values())=={1} and all(x==1 and y==T[s] for A,B in P for s,x,y in A+B)
print([sum(y-x+1 for s,x,y in A+B) for A,B in P]);json.dump(P,open('plan6.json','w'))
f='/home/claude/app/nights.js';n=open(f).read();i=n.index('\n};\nconst SURAHS')
assert '\n6:' not in n
open(f,'w').write(n[:i]+',\n6:'+json.dumps(P,separators=(',',':'))+n[i:])
p='/home/claude/app/app.js';s=open(p).read()
def r(a,b):
    global s;assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
r("const avgA=p=>","""const KINDS={
  57:{name:'ختمة القانتين',who:'عن أبي هريرة رضي الله عنه، قال رسول الله صلى الله عليه وسلم:',src:'أخرجه ابن خزيمة (١١٤٢)',
    h:'«مَنْ قَرَأَ فِي لَيْلَةٍ مِائَةَ آيَةٍ لَمْ يُكْتَبْ مِنَ الْغَافِلِينَ، أَوْ كُتِبَ مِنَ الْقَانِتِينَ»'},
  30:{name:'ختمة القانتين المخلصين',who:'عن أبي هريرة رضي الله عنه، قال رسول الله صلى الله عليه وسلم:',src:'أخرجه الحاكم في المستدرك، وقال: صحيح على شرط مسلم',
    h:'«مَنْ صَلَّى فِي لَيْلَةٍ بِمِائَةِ آيَةٍ لَمْ يُكْتَبْ مِنَ الْغَافِلِينَ، وَمَنْ صَلَّى فِي لَيْلَةٍ بِمِائَتَيْ آيَةٍ فَإِنَّهُ يُكْتَبُ مِنَ الْقَانِتِينَ الْمُخْلَصِينَ»'},
  6:{name:'ختمة المقنطرين',who:'عن عبد الله بن عمرو بن العاص رضي الله عنهما، قال رسول الله صلى الله عليه وسلم:',src:'أخرجه أبو داود (١٣٩٨)',
    h:'«مَنْ قَامَ بِعَشْرِ آيَاتٍ لَمْ يُكْتَبْ مِنَ الْغَافِلِينَ، وَمَنْ قَامَ بِمِائَةِ آيَةٍ كُتِبَ مِنَ الْقَانِتِينَ، وَمَنْ قَامَ بِأَلْفِ آيَةٍ كُتِبَ مِنَ الْمُقَنْطِرِينَ»'}
};
const ORDER=[57,30,6], isKind=n=>ORDER.some(p=>KINDS[p].name===n);
const hadith=p=>`<p class="soft">${KINDS[p].who}</p><blockquote class="hadith">${KINDS[p].h}</blockquote><p class="soft">${KINDS[p].src}</p>`;
const avgA=p=>""")
i=s.index("const HADITH=");j=s.index("\n",i);s=s[:i]+s[j+1:]
r("30:[1,3,5,7,7,7]}","30:[1,3,5,7,7,7],6:[1,2,3]}")
r("return`<span>${h}</span>`","return`<span class=\"${K.plan===6?'big':''}\">${h}</span>`")
i=s.index("const planCard=");j=s.index("function viewStart(){")
s=s[:i]+"""const planCard=(p,on)=>`<label class="card"><input type="radio" name="plan" value="${p}" ${on?'checked':''}><span><b>${KINDS[p].name}</b><small>${cnt(p,'','','ليالٍ','ليلة')}، بمتوسط ${nAya(avgA(p))} ونحو ${nPg(avgP(p))}</small></span></label>`;
const planPick=on=>`<fieldset><legend>نوع الختمة</legend>${ORDER.map(p=>planCard(p,p===on)).join('')}</fieldset>`;
"""+s[j:]
r("ابدأ «ختمة التهجد» من","ابدأ من")
i=s.index("  <div><p class=\"soft\">عن أبي هريرة");j=s.index("</div></div>`;",i)
s=s[:i]+"""  <div id="s-h">${hadith(K.plan)}"""+s[j:]
r("$('#s-m').innerHTML=mihrab()}","$('#s-m').innerHTML=mihrab();$('#s-h').innerHTML=hadith(K.plan)}")
r("S.list.push(newK({plan:p,","S.list.push(newK({name:KINDS[p].name,plan:p,")
r("${markForm(S.list.length?'':'ختمة التهجد',c)}${planPick(plan)}","${planPick(plan)}${markForm(KINDS[plan].name,c)}")
r("متى تقرؤها؟</legend>","متى تقرؤها؟</legend>")
r("$('form',dlg).oninput=()=>{","$('form',dlg).oninput=e=>{const f=$('#f-m',dlg);if(e.target.name==='plan'&&f&&(!f.value.trim()||isKind(f.value.trim())))f.value=KINDS[e.target.value].name;")
r("Object.assign(K,{plan:p,start:","if(isKind(K.name))K.name=KINDS[p].name;\n    Object.assign(K,{plan:p,start:")
r("K=newK(), canSave","K=newK({name:KINDS[57].name}), canSave")
r("S.list[0]||newK();","S.list[0]||newK({name:KINDS[57].name});")
r("s=p.R>=2*b?","s=K.plan===6?`يتأخر الختم عن موعده بـ${nLayin(b)}.`:p.R>=2*b?")
r("""<p class="soft">${ar(K.plan)} وردًا، بمتوسط ${nAya(avgA(K.plan))} في الورد</p>""","""<p class="soft">${KINDS[K.plan].name}: ${cnt(K.plan,'','','أوراد','وردًا')}، بمتوسط ${nAya(avgA(K.plan))} في الورد</p><div class="mid">${hadith(K.plan)}</div>""")
s=s.replace("من ${ar(K.plan)} وردًا</p></div>","من ${cnt(K.plan,'','','أوراد','وردًا')}</p></div>").replace("`من ${ar(K.plan)} وردًا`","`من ${cnt(K.plan,'','','أوراد','وردًا')}`").replace("من ${ar(K.plan)} وردًا. يُحفظ","من ${cnt(K.plan,'','','أوراد','وردًا')}. يُحفظ")
open(p,'w').write(s)
h=open('/home/claude/app/index.html').read();a='على 57 أو 30 ليلة، يقرأ فيها المستخدم كل ليلة';assert a in h
h=h.replace(a,'على 57 أو 30 أو 6 ليالٍ (ختمة القانتين، والقانتين المخلصين، والمقنطرين)، يقرأ فيها المستخدم كل ليلة');open('/home/claude/app/index.html','w').write(h)
w=open('/home/claude/app/sw.js').read().replace("'shell-2'","'shell-3'");open('/home/claude/app/sw.js','w').write(w)
c=open('/home/claude/app/style.css').read()+'''.mihrab .big{gap:3px}
.mihrab .big svg,.start .mihrab .big svg{width:clamp(44px,13vw,60px);height:clamp(44px,13vw,60px);stroke-width:.9}
.mihrab .big .now{stroke-width:1.4}
.mid{text-align:center}
.hadith{text-wrap:balance}
'''
open('/home/claude/app/style.css','w').write(c)
