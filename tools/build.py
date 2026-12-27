import io,json,sys,logging
from multiprocessing import Pool
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.ttLib.scaleUpem import scale_upem
logging.disable(50)
D='/home/claude/dl/ml/';O='/home/claude/app/'
def sub(path,uni,out,em=640):
    f=TTFont(path);o=subset.Options();o.hinting=False;o.name_IDs=[0,7];o.glyph_names=False;o.notdef_outline=False;o.drop_tables+=['feat','just','morx','prop','DSIG']
    s=subset.Subsetter(o);s.populate(unicodes=uni);s.subset(f)
    if em:scale_upem(f,em)
    f.flavor='woff2';f.save(out)
def fix(p,d):
    # عيوب في بيانات المصدر، تحقّقنا منها من عرض السطور وعلامات الآيات
    if p in(177,443):
        i={177:10,443:11}[p]; w=d['lines'][i]['words'].pop(); d['lines'][i+1]['words'].insert(0,w)
        assert w['word'] in('وَهُمْ','وَصَدَقَ'),w
    if p==254:
        c=None; nx=lambda c,k=1: c if not k else nx(0xfbd3 if c==0xfbb1 else c+1,k-1)
        for l in d['lines']:
            for w in l.get('words',[]):
                n=[len(t) for t in w['qpcV1'].split()]
                if w['location']=='13:37:8': n=[1,1]; c=0xfb8f
                if c:
                    t=[]
                    for k in n: t.append(''.join(chr(nx(c,j)) for j in range(k))); c=nx(c,k)
                    w['qpcV1']=' '.join(t)
        assert c==0xfc16,hex(c)
def page(p):
    d=json.load(open(f'{D}mushaf/QPC1/page-{p:03}.json'));f=TTFont(f'{D}fonts/QPC1/p{p:03}.woff2')
    fix(p,d)
    cm=f.getBestCmap();hm=f['hmtx'];gs=f['glyf'];em=f['head'].unitsPerEm
    L=[];W=[];used=set()
    for l in d['lines']:
        if l['type']=='surah-header': L.append(int(l['surah']));W.append(0)
        elif l['type']=='basmala': L.append(0);W.append(0)
        else:
            segs=[];w=0
            for x in l['words']:
                s,a,_=x['location'].split(':');k=f'{s}:{a}'
                if not segs or segs[-1][0]!=k: segs.append([k,[]])
                for g in x['qpcV1'].split():
                    segs[-1][1].append(g);
                    for c in g:
                        used.add(ord(c)); w+=hm[cm[ord(c)]][0]
            L.append([[k,' '.join(g)] for k,g in segs]);W.append(w/em)
    # visible glyphs in the page's own range that are never used would mean lost text
    lo,hi=min(used),max(used)
    order=f.getGlyphOrder(); lost=[(hex(c),cm[c]) for c in cm if lo<=c<=hi+3 and c not in used and gs[cm[c]].numberOfContours!=0]
    empty=[hex(c) for c in used if gs[cm[c]].numberOfContours==0]
    sub(f'{D}fonts/QPC1/p{p:03}.woff2',used,f'{O}f/p{p:03}.woff2')
    return p,L,W,lost,empty
if __name__=='__main__':
    with Pool(2) as P: R=P.map(page,range(1,605),chunksize=8)
    print('lost',[(r[0],r[3][:5],len(r[3])) for r in R if r[3]][:20]);print('empty',[(r[0],r[4]) for r in R if r[4]][:20])
    out=[]
    for p,L,W,_,_ in R:
        m=max(W); out.append({'p':p,'w':round(m,3),'l':L,'c':[i for i,w in enumerate(W) if w and w<m*(.9 if p>=600 else .86)]})
    from collections import Counter
    print('centred',[(o['p'],o['c'],[round(R[o['p']-1][2][i]/o['w'],2) for i in o['c']]) for o in out if o['c']])
    print('w',sorted(o['w'] for o in out)[::60])
    json.dump(None,open('/dev/null','w'))
    open(O+'data/pages.json','w').write('[\n'+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in out)+'\n]\n')
    u=[0xfb8c,0xfc20,0xfc21,0xfb51,0xfb52,0xfb53,0xfb54,0xfb55,0xfb56,0xfb64,0xfb65,0xfb66,0xfb8a,0xfb8b]+list(range(0xfb8d,0xfbb2))+list(range(0xfbd3,0xfc20))
    sub(D+'fonts/QPC1/QPC1BSML.ttf',u,O+'f/sura.woff2',1024)
