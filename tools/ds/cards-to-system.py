import json, os, re, html as H
import sys
T=os.environ.get('DS_TMP','.')+'/'
P=sys.argv[1].rstrip('/')+'/components/'
d=json.load(open(T+'cap2.json')); d['items']+=json.load(open(T+'cap3.json'))['items']; d['items']+=json.load(open(T+'cap-phone.json'))['items'] if os.path.exists(T+'cap-phone.json') else []; G=d['grain'].replace('<svg','<svg style="position:absolute;width:0;height:0" aria-hidden="true"',1)
head=open(P+'Card/preview.html').read(); head=head[head.index('<!doctype'):head.index('<body>')]
DOC={
 # merged (Dec 11): one component, its versions as states
 'YourWork':('Cards','What is yours and what an agent can take','Sam\'s Home: what only he can do, then what Riley, Orin or North can take, each with its one move. Hand them over takes all of the second group.'),
 'InProgress':('Cards','Things in motion, quiet','What is happening that does not need you: who is on it, one line of where it is, a tick meter. Done items say so and clear.'),
 'WorkInProgress':('Cards','Work in progress','The Work page\'s running list: a thumbnail, what it is, who asked and where it is.'),
 'WorkRows':('Lists','Work rows','Suggested work as rows: thumbnail, title, kind, what it is about, when, and who has it.'),
 'AgentCard':('Cards','An agent','An agent\'s face, name and what it does.'),
 'AttentionRows':('Lists','What to pay attention to','Company Health\'s rows: each metric off its pace, with its bar, the pace mark in salmon, and the gap in plain words; the row opens the metric.'),
 'ChatAnswer':('Chat','An answer with its chart','North\'s answer in the chat: a sentence or two, the chart it is about, and its row of moves.'),
 'DeckCard':('Cards','The team\'s deck','The deck everyone works from, with when it last changed.'),
 'DeckCover':('Cards','A deck cover','A deck at a glance before you open it.'),
 'AskBar':('Chat','The ask bar on a page','The one chat bar: attach, @ to bring in a person or agent, voice. On Your Day it carries the questions you are likely to ask.'),
 'Composer':('Chat','The chat bar, typing','The same bar as everywhere else: same roundness, attach, voice, send.'),
 'Working':('Chat','North working','One line saying what North is doing, step by step, in place of the answer until it lands.'),
 'UserMessage':('Chat','What you asked','Your words in a quiet bubble on the right.'),
 'RoutineOffer':('Cards','A routine North offers','When you have asked for the same thing a few times, North offers to make it a routine, in the conversation where it noticed. Only you see it until you approve it.'),
 'MeetingCard':('Chat','A meeting North drafted','Ask North to book something and the meeting comes back drafted: when, who, what it is about. Change anything, then book it.'),
 'TaskCard':('Chat','A task for someone','Ask North to have someone do something: the ask, who, and when it is due, ready to send.'),
 'MessageCard':('Chat','A message North drafted','Tell someone something through North: the message, written as you, going to the conversation you already have with them.'),
 'AnswerWithTake':('Chat','An answer an agent has a take on','When an agent has something to add, its line sits under the answer: one underlined line, the whole line the tap.'),
 'PeopleThread':('Chat','People in the chat','A conversation with teammates in the same chat: names, faces, and North when it is asked in.'),
}
# what each phone version keeps and what it leaves for the page it opens (DESIGN-RULES.md, What a screen shows)
PHONE={
 'ChatBar':'On the phone the ask is North at the foot of every page and the same bar at the foot of the chat; what you type and its placeholder are at least medium weight.',
 'NeedsYou':'One need at a time. Its one move is the card\'s foot band ("Make the call →"); the line that says what is at stake stays ("About +$680K by Dec 31 if he moves back"), everything else is one tap in.',
 'Calendar':'Desktop\'s Day view on a week strip that swipes: meetings as blocks as long as they run, your task inside. The month grid is one tap (Month), not on screen.',
 'MetricTile':'Four key numbers as a grid of small tiles: name, number, and the one line against target. The chart is in the tile\'s page, not the tile.',
 'AskBar':'On the phone the ask is North at the foot of every page; it opens the chat. The suggestions live in the chat, not on every page.',
 'Composer':'The same bar at the foot of the chat; what you type and its placeholder are at least medium weight.',
}
merged={}
for it in d['items']:
  if not it['states']: continue
  m=merged.setdefault(it['name'],{'where':it['where'],'states':[]})
  # each capture's first state leads its version: the system shows the first version, and every version's lead when it opens
  for i,st in enumerate(it['states']): st['lead']=i==0; st['v']=len(m.setdefault('vs',[])) # which version it belongs to
  m['vs'].append(1)
  m['states']+=it['states']
written=[]
FIRST={'Answer':'Answered','NeedsYou':'Rest','WorkList':'Rest','ChatBar':'Typing','Checkbox':'Rest'}
for n0,m in merged.items():
  f=FIRST.get(n0)
  if f: m['states'].sort(key=lambda st: 0 if st['label']==f else 1)
# a hover that captured nothing new is not a state: drop any state whose markup matches one already shown
norm=lambda h: re.sub(r'\sdata-hov="[^"]*"','',h)
# hovers that look the same as rest once captured (their change lives in motion the capture can't hold): not shown
SAME={('GoalTiles','Hover'),('InProgress','Hover a row'),('WorkInProgress','Hover'),('ConversationList','Hover'),('RoutineOffer','Hover')}
for n0,m in merged.items():
  m['states']=[st for st in m['states'] if (n0,st['label']) not in SAME]
for m in merged.values():
  seen=set(); keep=[]
  for st in m['states']:
    k=norm(st['html'])
    if k in seen: continue
    seen.add(k); keep.append(st)
  m['states']=keep
# long cards show their first state, then "Show more" (navy text) for the rest; one very tall state is cut at CLIP with the same move
CLIP=640
MORE='''<style>.ds-clip{position:relative;max-height:var(--clip);overflow:hidden}.ds-clip.is-open{max-height:none}.ds-clip:not(.is-open)::after{content:"";position:absolute;left:0;right:0;bottom:0;height:72px;background:linear-gradient(rgba(254,251,249,0),var(--paper,#fefbf9));pointer-events:none}
.ds-more-b{display:block;margin:10px 0 0;padding:0;border:0;background:none;font:500 13px/18px var(--font-sans,var(--font));color:var(--navy);cursor:pointer}</style>
<script>document.addEventListener('click',function(e){var b=e.target.closest('.ds-more-b');if(!b)return;var c=document.querySelector('.ds-clip');var o=c.classList.toggle('is-open');b.textContent=o?'Show less':b.dataset.more;});</script>'''
for n,m in merged.items():
  grp,sub,desc=DOC[n]
  # a state's name, in one style, only when there's more than one state; never where it's used (hard rule, Dec 11)
  many=len(m['states'])>1
  blocks=''.join(f'<div class="ds-blk{" is-phone" if s.get("phone") else ""}{" is-lead" if s.get("lead") else ""}" data-v="{s.get('v',0)}">{f"""<p class="ds-cap">{H.escape(s["label"])}</p>""" if many else ""}{s["html"]}</div>' for s in m['states'])
  full=sum(s['h'] for s in m['states'])+len(m['states'])*56+60
  first=m['states'][0]['h']+56+40
  if full>CLIP+120:
    cut=min(first,CLIP); more=len(m['states'])-1
    label=f'Show {more} more' if more and first<=CLIP else 'Show more'
    blocks=MORE+f'<div class="ds-clip" style="--clip:{cut}px">{blocks}</div><button type="button" class="ds-more-b" data-more="{label}">{label}</button>'
    height=cut+40
  else:
    height=full
  width=1168  # wider than the app's 960px phone breakpoint, or the cards render in their phone layout
  out=f'<!-- @dsCard group="{grp}" height={height} width={width} subtitle="{H.escape(sub)}" -->\n'+head+'<body>\n'+G+blocks+'\n</body>\n</html>\n'
  os.makedirs(P+n,exist_ok=True); open(P+n+'/preview.html','w').write(out)
  states=', '.join(s['label'] for s in m['states'])
  phone_note=PHONE.get(n,'') if any(s.get('phone') for s in m['states']) else ''
  open(P+n+'/README.md','w').write(f"# {n}\n\n{desc}\n\n"+(f"- **On the phone:** {phone_note}\n" if phone_note else "")+"- Captured from the prototype as it renders today, so it is the product's own markup and styles. Change it in the app and re-capture; never redraw it here.\n")
  written+= [f'project/components/{n}/preview.html', f'project/components/{n}/README.md']
json.dump(written,open(T+'written.json','w')); print(len(merged),'components', len(written),'files')

import re as _re
w=P+'Working/preview.html'
if os.path.exists(w):
  x=open(w).read(); x=_re.sub(r'height=\d+ ','height=150 ',x,count=1); x=_re.sub(r'height: \d+px','height: auto',x,count=1); open(w,'w').write(x)
