import json
from schedule import N,T
D='/home/claude/dl/ml/mushaf/QPC1/page-%03d.json'
words={};rub=set();pgw={}
for p in range(1,605):
    for l in json.load(open(D%p))['lines']:
        for w in l.get('words',[]):
            s,a,i=map(int,w['location'].split(':'));words.setdefault((s,a),{}).setdefault(p,0);words[(s,a)][p]+=1;pgw[p]=pgw.get(p,0)+1
            if '۞' in w['word']: rub.add((s,a))
print('rub',len(rub))
A=[(s,a) for s in range(1,115) for a in range(1,T[s]+1)];ix={k:i for i,k in enumerate(A)}
hdr=0.12 # عنوان السورة وبسملتها
sz=[sum(n/pgw[p] for p,n in words[k].items())+(hdr if k[1]==1 else 0) for k in A]
C=[0]
for x in sz:C.append(C[-1]+x)
n=len(A);print('pages',C[-1])
starts={ix[(s,1)] for s in range(1,115)}
mine=set()
for a,b in N:
    for s,x,y in a: mine.add(ix[(s,y)]+1)
front=sorted({0}|starts|{ix[k] for k in rub}|mine)           # حدود القراءة من البداية
back=sorted(starts|{n,ix[(37,83)]})                           # من النهاية: سور كاملة (والصافات كما قسمها الجدول)
import sys
LOW=float(sys.argv[1]);FL=int(sys.argv[2]);NN=6;P=C[-1]/NN;M=n/NN
def cost(ay,pg,i0,i1,j0,j1):
    c=((pg-P)/4)**2+((ay-M)/60)**2
    if ay<1000:c+=LOW+((1000-ay)/3)**2
    if i1!=i0 and not(i1 in starts or i1 in mine):c+=.5
    if i1==i0 or j1==j0:c+=.8                                # يُفضّل أن تجمع الليلة بين الطرفين
    return c
# state: (front i, back j) after k nights
cur={(0,n):(0,None)};H=[cur]
fi={v:k for k,v in enumerate(front)};bi={v:k for k,v in enumerate(back)}
for k in range(1,NN+1):
    nx={}
    for (i,j),(c,_) in cur.items():
        for jj in reversed(back[:bi[j]+1]):
            if jj<i:break
            pb=C[j]-C[jj];ab=j-jj
            if pb>P+30 or ab>1600:break
            for ii in front[fi[i]:]:
                if ii>jj:break
                pg=pb+C[ii]-C[i];ay=ab+ii-i
                if pg>P+30 or ay>1600:break
                if pg<P-30 or ay<FL:continue
                left=C[jj]-C[ii]
                if abs(left-P*(NN-k))>90:continue
                t=c+cost(ay,pg,i,ii,j,jj)
                if (ii,jj) not in nx or t<nx[(ii,jj)][0]:nx[(ii,jj)]=(t,(i,j))
    cur=dict(sorted(nx.items(),key=lambda x:x[1][0])[:6000]);H.append(cur)
    
ends=[(v[0],s) for s,v in cur.items() if s[0]==s[1]]
print(len(ends),min(ends))
s=min(ends)[1];path=[s]
for k in range(NN,0,-1): s=H[k][s][1];path.append(s)
path=path[::-1];out=[]
def rng(x,y):
    r=[]
    for k in A[x:y]:
        if r and r[-1][0]==k[0]:r[-1][2]=k[1]
        else:r.append([k[0],k[1],k[1]])
    return r
for k in range(NN):
    (i,j),(ii,jj)=path[k],path[k+1];a,b=rng(i,ii),rng(jj,j);out.append([a,b])
    e='سورة' if ii in starts else 'جدول' if ii in mine else 'ربع'
    print(k+1,ii-i+j-jj,round(C[ii]-C[i]+C[j]-C[jj],1),a,b,e)
from collections import Counter
c=Counter((s,q) for a,b in out for s,x,y in a+b for q in range(x,y+1));print('cover',len(c),set(c.values()),set(c)==set(A))
json.dump(out,open('plan6.json','w'))
pg=[sum(sz[ix[(s,q)]] for s,x,y in a+b for q in range(x,y+1)) for a,b in N];print('57 pages',round(min(pg),1),round(max(pg),1))
