# Downloads the Khmer section of every Wiktionary entry with a pronunciation. Usage: python -I fetch-wiktionary.py wikt.json
import http.client,urllib.request,urllib.parse,json,re,sys,time
sys.stdout.reconfigure(encoding='utf-8')
out=sys.argv[1];cont={};res={};n=0;bad=0
def get(p):
    for a in range(8):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://en.wiktionary.org/w/api.php?'+urllib.parse.urlencode(p),headers={'User-Agent':'Khmeroman/1.0 (data build script)'}),timeout=60))
        except urllib.error.HTTPError as e:
            if e.code!=429 and e.code<500: raise
            w=int(e.headers.get('Retry-After') or 0) or 20*(a+1);print('wait',w,flush=True);time.sleep(w)
        # An answer cut off in the middle is an HTTPException, or a ValueError when it only fails to parse.
        except (OSError,ValueError,http.client.HTTPException): print('no answer',flush=True);time.sleep(20*(a+1))
    raise SystemExit('gave up')
while True:
    p=dict(action='query',generator='categorymembers',gcmtitle='Category:Khmer terms with IPA pronunciation',gcmlimit=50,gcmnamespace=0,prop='revisions',rvprop='content|ids',rvslots='main',format='json',formatversion=2,maxlag=5,**cont)
    r=get(p)
    if 'error' in r:
        bad+=1;print(r['error'].get('code'),flush=True)
        if bad==60: raise SystemExit('gave up')
        time.sleep(10);continue
    bad=0
    for q in r.get('query',{}).get('pages',[]):
        if 'revisions' in q:
            t=q['revisions'][0]['slots']['main']['content']
            m=re.search(r'(?ms)^==\s*Khmer\s*==\s*$(.*?)(?=^==[^=]|\Z)',t)
            res[q['title']]={'rev':q['revisions'][0]['revid'],'km':m[1] if m else t}
    n+=1
    if n%20==0: print(n,len(res),flush=True)
    cont=r.get('continue')
    if not cont: break
    time.sleep(1.5)
json.dump(res,open(out,'w',encoding='utf-8'),ensure_ascii=False);print('done',len(res))
