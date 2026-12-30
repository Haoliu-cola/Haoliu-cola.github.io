from pathlib import Path
from html import escape as esc
import json
from datetime import datetime
here = Path(__file__).resolve().parent
data=json.loads((here / 'papers.json').read_text())
src=(here / 'template.html').read_text()
icons=dict(
 moon='M21 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10Z',
 sun='M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
 menu='M3 6h18M3 12h18M3 18h18',close='M5 5l14 14M19 5 5 19',
 file='M14 2H5v20h14V7ZM14 2v6h5M8 12h8m-8 4h6',
 mail='M4 4.5h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM2 6l10 7 10-7',
 scholar='M1 9l11-6 11 6-11 6ZM5 12v5q7 6 14 0v-5m3-2v7',
 github='M9 22v-3.8c-4.3 1.4-4.3-2.2-6-2.7m12 6.5v-3.9c0-1-.3-1.6-.8-2 3.2-.4 6.4-1.6 6.4-7.1 0-1.4-.5-2.7-1.4-3.6.2-.6.6-2.1-.2-3.7-1.8 0-3.2 1-4.2 1.7a15 15 0 0 0-5.7 0C8.1 2.7 6.7 1.7 5 1.7c-.8 1.6-.4 3.1-.2 3.7A5.5 5.5 0 0 0 3.4 9c0 5.5 3.2 6.7 6.4 7.1-.5.4-.8 1.2-.8 2',
 linkedin='M3 9h3.5v12H3ZM6.5 4.5a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 1 1 3.6 0M10 21V9h3.4v1.8C16 7 21 8.6 21 13.7V21h-3.5v-6.2c0-3.7-4-3.5-4 0V21Z',
 pin='M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 down='M6 9l6 6 6-6',globe='M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 cite='M4 7h6v7q0 4-5 5l-1-2q3-1 3-3H4ZM14 7h6v7q0 4-5 5l-1-2q3-1 3-3h-3Z',
 expand='M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6')
def icon(n):
 return f'<svg class="i {n}" viewBox="0 0 24 24" aria-hidden="true"><path d="{icons[n]}"/></svg>'
for k in icons:src=src.replace('{{'+k+'}}',icon(k))
topics=['Selected','All papers','Post-training','Recursive self-improvement','Test-time scaling','Graph learning','Tabular & clinical learning']
filters=''.join(f'<button data-filter="{esc(t)}" aria-pressed="{str(i==0).lower()}">{esc(t)}</button>' for i,t in enumerate(topics))
def paper(p):
 id=p['id']; a=p.get('arxiv'); url=p.get('paper') or 'https://arxiv.org/abs/'+a
 authors=esc(p['authors']).replace('Hao Liu','<strong>Hao Liu</strong>')
 title=esc(p['title']); short=p.get('short','')
 tags=p['topics']+(['Selected'] if short else [])
 fig=''
 if p.get('figure'):
  fig=f'<button class="figure" aria-label="Enlarge {id.upper()} figure"><img loading="lazy" src="assets/homepage/{p["figure"]}" alt="{esc(p["alt"])}">{icon("expand")}</button>'
 links=''
 for name,href,ic in [('Project',p.get('project'),'globe'),('Paper',url,'file'),('Code',p.get('code'),'github'),('Slides',p.get('slides'),'file')]:
  if href:links+=f'<a href="{esc(href)}">{icon(ic)}{name}</a>'
 detail=''
 if 'detail' in p:detail=f'<details><summary>Read more {icon("down")}</summary><p>{esc(p["detail"])}</p></details>'
 venue=p['venue']
 conf={'ICLR':'International Conference on Learning Representations','NeurIPS':'Advances in Neural Information Processing Systems','The Web':'The Web Conference'}.get(venue.split()[0],venue)
 if venue.startswith('The Web'):conf='The Web Conference'
 if 'Workshop' in venue:conf='NeurIPS Workshop on Table Representation Learning'
 typ='article' if venue.startswith('arXiv') else 'inproceedings'
 journal='journal' if typ=='article' else 'booktitle'
 if typ=='article':conf='arXiv preprint arXiv:'+a
 bib='@'+typ+'{'+p['authors'].split(',')[0].strip('*').split()[-1].lower()+str(p['year'])+id+',\n  title = {{'+p['title']+'}},\n  author = {'+p['authors'].replace('*','').replace(', ',' and ')+'},\n  '+journal+' = {'+conf+'},\n  year = {'+str(p['year'])+'},\n  url = {'+url+'}\n}'
 marker='<span class="equal">* Equal contribution</span>' if '*' in authors else ''
 shortbadge=f'<b>{esc(short)}</b>' if short else ''
 return f'''<article class="publication {'plain' if not fig else ''}" id="{id}" data-topics="{esc('|'.join(tags))}" {'' if short else 'hidden'}>{fig}<div class="description"><div class="meta">{shortbadge}<span>{esc(venue)}</span><small>{esc(p["topic_label"])}</small></div>
 <h3><a href="{url}">{title}</a></h3><div class="authors">{authors} {marker}</div>
 <p>{esc(p["summary"])}</p><div class="actions">{links}<button class="citebtn">{icon('cite')}BibTeX</button><template>{esc(bib)}</template></div>{detail}</div></article>'''
src=src.replace('{{papers}}',''.join(map(paper,data))).replace('{{filters}}',filters).replace('{{total}}',str(len(data)))
# Build one timeline so expanding the archive only reveals older entries.

def news_item(month, kind, body):
 label=datetime.strptime(month,'%Y-%m').strftime('%b %Y')
 return f'<li data-kind="{kind}"><time datetime="{month}">{label}</time><span>{body}</span></li>'

def news_lists(papers):
 events=[
  ('2025-07','milestone','I joined Amazon Web Services as an Applied Scientist in Seattle.'),
  ('2025-05','milestone','I defended my dissertation, <a href="https://repository.library.washu.edu/eng_etds/1289/">Towards Graph Foundation Models: Few-shot and Zero-shot Learning on Graphs</a>, and celebrated my PhD graduation at WashU.'),
 ]
 decisions={}
 # Use the arXiv sequence to order releases within the same month.
 for p in sorted(papers,key=lambda item:item.get('arxiv',''),reverse=True):
  n=p.get('news')
  if not n:
   continue
  link=f'<a href="#{esc(p["id"])}">{esc(n["name"])}</a>'
  if 'released' in n:
   keyword=f'<b>{esc(n["keyword"])}</b>'
   announcement=esc(n['announcement']).replace('{paper}',link).replace('{keyword}',keyword)
   events.append((n['released'],'release',announcement))
  # One current venue per paper. A conference decision supersedes a workshop.
  if 'accepted' not in n:
   continue
  venue,_,distinction=p['venue'].partition(' · ')
  label=esc(n.get('venue_name',venue))
  destination=f'<strong>{label}</strong>'
  if 'venue_url' in n:
   destination=f'the <a class="event" href="{esc(n["venue_url"])}">{label}</a>'
  if distinction=='Spotlight':
   destination+=' for a <strong>spotlight presentation</strong>'
  decisions.setdefault((n['accepted'],destination),[]).append(link)

 for (month,venue),links in decisions.items():
  thanks=' Many thanks to all my collaborators!' if len(links)>1 and month=='2026-12' else ''
  names=' and '.join(links) if len(links)<=2 else ', '.join(links[:-1])+', and '+links[-1]
  verb='was' if len(links)==1 else 'were'
  events.append((month,'acceptance',f'{names} {verb} accepted at {venue}.'+thanks))

 ordered=sorted(events,key=lambda row:row[0],reverse=True)
 items=[news_item(*row) for row in ordered]
 return '\n'.join(items[:3]),'\n'.join(items[3:])

recent,archive=news_lists(data)
src=src.replace('{{recent_news}}',recent).replace('{{older_news}}',archive)
(here.parent / 'index.html').write_text(src)
