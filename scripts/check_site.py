"""Dependency/link and publication-boundary audit; stdlib only, safe for CI."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import argparse,re,json,hashlib

class Page(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.links=[];self.ids=set();self.viewport=False;self.lang=False
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if a.get('id'):self.ids.add(a['id'])
  if t=='html':self.lang=a.get('lang','').startswith('zh')
  if t=='meta' and a.get('name')=='viewport':self.viewport=True
  for k in ['href','src','poster']:
   if k in a:self.links.append((t,k,a[k]))

def audit(site):
 site=site.resolve();pages={};errors=[];links=0;css_urls=0
 for p in site.rglob('*.html'):
  h=Page();h.feed(p.read_text(encoding='utf-8-sig'));pages[p]=h
  if not h.viewport or not h.lang:errors.append(f'Missing mobile viewport/language: {p.relative_to(site)}')
 def check(p,value,fragment=True):
  nonlocal links
  if not value or value.startswith(('data:','mailto:','tel:','javascript:')):return
  u=urlsplit(value)
  if u.scheme in ('http','https') or value.startswith('//'):return
  if u.scheme or value.startswith('/'):
   errors.append(f'Nonportable URL in {p.relative_to(site)}');return
  dst=(p.parent/unquote(u.path)).resolve() if u.path else p
  if dst.is_dir():dst/= 'index.html'
  if not dst.is_relative_to(site) or not dst.is_file():errors.append(f'Missing target: {p.relative_to(site)} -> {value}');return
  if fragment and u.fragment and dst in pages and unquote(u.fragment) not in pages[dst].ids:errors.append(f'Missing anchor: {p.relative_to(site)} -> {value}')
  links+=1
 for p,h in pages.items():
  for tag,key,value in h.links:check(p,value,fragment=tag not in ('use','image'))
 for p in site.rglob('*.css'):
  for value in re.findall(r'url\(\s*[\'\"]?([^\)\'\"]+)',p.read_text(encoding='utf-8-sig')):check(p,value,False);css_urls+=1
 sensitive=re.compile(r'\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[0-9A-Z]{16})\b|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----')
 for p in site.rglob('*'):
  if not p.is_file():continue
  if p.suffix.lower() in ('.pdf','.pptx','.doc','.docx','.log','.zip','.py','.ps1'):errors.append(f'Unexpected publication type: {p.relative_to(site)}')
  if p.suffix.lower() in ('.html','.js','.css','.json','.md') and sensitive.search(p.read_text(encoding='utf-8-sig')):errors.append(f'Credential-shaped text needs review: {p.relative_to(site)}')
 courses={cid:len(list((site/'courses'/cid/sub).glob('*.html'))) for cid,sub in [('electromagnetics','lessons'),('microwave','chapters'),('optimization','chapters')]}
 expected={'electromagnetics':17,'microwave':13,'optimization':4}
 for k,v in courses.items():
  if v<expected[k]:errors.append('Unexpected missing lessons: '+k)
 report={'status':'PASS' if not errors else 'FAIL','htmlPages':len(pages),'lessons':courses,'localReferencesChecked':links,'fontAndCssUrlsChecked':css_urls,'publicationAudit':'No raw courseware/exams/logs or credential patterns in site' if not errors else 'See errors','errors':errors,'browserVisual':'Not verified; browser app access was denied. Static and logic checks do not equal visual QA.'}
 return report
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--site',default='outputs/course-hub/site');parser.add_argument('--report');args=parser.parse_args();result=audit(Path(args.site));print(json.dumps(result,ensure_ascii=False,indent=2))
 if args.report:Path(args.report).write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
 raise SystemExit(0 if result['status']=='PASS' else 1)
