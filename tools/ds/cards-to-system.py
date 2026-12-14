import json, os, re, html as H
import sys
T=os.environ.get('DS_TMP','.')+'/'
P=sys.argv[1].rstrip('/')+'/components/'
d=json.load(open(T+'cap2.json')); d['items']+=json.load(open(T+'cap3.json'))['items']; d['items']+=json.load(open(T+'cap-phone.json'))['items'] if os.path.exists(T+'cap-phone.json') else []; G=d['grain'].replace('<svg','<svg style="position:absolute;width:0;height:0" aria-hidden="true"',1)
head=open(P+'Card/preview.html').read(); head=head[head.index('<!doctype'):head.index('<body>')]
DOC={
 # merged (Dec 11): one component, its versions as states
 'ChatBar':('Chat','The one chat bar','The same bar everywhere, on a page and in a conversation: attach, @ to bring in a person or agent, voice, send; same roundness. On Your Day it carries the questions you are likely to ask.'),
 'DraftCard':('Chat','What North drafts for you','Ask for a meeting, a task or a message and it comes back drafted as you: who, when, what it is about. Change anything in place, then the one move (Book it, Send to Heather) in its foot.'),
 'Answer':('Chat','An answer, from ask to answer','What you asked in a quiet bubble on the right; North working, one line at a time; then the answer: a sentence or two, the chart it is about, its moves. When an agent has something to add, its line sits under it: one underlined line, the whole line the tap.'),
 'WorkList':('Lists','Work, as a list','Work as rows: what it is, who has it, where it is, and its one move. What needs you leads; what is in motion stays quiet (who is on it, a line of where it is, a tick meter), and done clears.'),
 'Deck':('Cards','A deck','The deck everyone works from: its cover at a glance and when it last changed; it opens to the deck.'),
 'RoutineCard':('Cards','A routine','A routine North runs for you, or offers when you have asked for the same thing a few times: what it does, when, and what it is on now. Only you see an offer until you approve it.'),
 'Heatmap':('Data','Every team at a glance','Company Health: a square for each measure a team owns, colored by where it stands against its pace. Point at one and it grows open in its place, over its neighbours: how far along, the pace mark, and a foot that opens the measure.'),
 'NeedsYou':('Cards','What needs you, one card','Leadership\'s list of what needs them: each row opens in place inside the card (never a drawer), the main call on the left and everything else on the right.'),
 'YourWork':('Cards','What is yours and what an agent can take','Sam\'s Home: what only he can do, then what Riley, Orin or North can take, each with its one move. Hand them over takes all of the second group.'),
 'InProgress':('Cards','Things in motion, quiet','What is happening that does not need you: who is on it, one line of where it is, a tick meter. Done items say so and clear.'),
 'MonthSoFar':('Cards','The month against its pace','The number you are measured by, big, over the month so far against the salmon pace line and target.'),
 'GoalTiles':('Cards','Q4 goals as tiles','Each goal a tile: what it is, where it stands, a bar with the pace dot, the call in the foot. Opens in place in its grid.'),
 'Calendar':('Cards','Your Day\'s calendar','The month on the left, the day on the right; meetings as filled blocks, no left accent bar.'),
 'WorkInProgress':('Cards','Work in progress','The Work page\'s running list: a thumbnail, what it is, who asked and where it is.'),
 'WorkRows':('Lists','Work rows','Suggested work as rows: thumbnail, title, kind, what it is about, when, and who has it.'),
 'AgentCard':('Cards','An agent','An agent\'s face, name and what it does.'),
 'AttentionRows':('Lists','What to pay attention to','Company Health\'s rows: each metric off its pace, with its bar, the pace mark in salmon, and the gap in plain words; the row opens the metric.'),
 'MetricTile':('Data','A key metric, at rest','A key metric at a glance: what it is called, where it is, how it is trending, whether it is on pace.'),
 'ChatAnswer':('Chat','An answer with its chart','North\'s answer in the chat: a sentence or two, the chart it is about, and its row of moves.'),
 'DeckCard':('Cards','The team\'s deck','The deck everyone works from, with when it last changed.'),
 'FileTiles':('Cards','Files as tiles','A file is a thumbnail and its name; its action, when it has one, is part of the same card.'),
 'DeckCover':('Cards','A deck cover','A deck at a glance before you open it.'),
 'Field':('Forms','A field you type in','Its name sits inside the box. Click in and the name steps up and shrinks (14 to 10), out of the way of what you type, and stays up while anything is in it; a problem shows in one line under it. A longer answer wraps and the box grows down with it, never runs off sideways. A navy tint, radius 4, a 0.5 hairline on every state; what you type is 14 and 500, and 16 on the phone so the page never zooms.'),
 'Checkbox':('Lists','A step or task you tick','A square that fills navy with a tick that draws itself when done, and unticks the same way; no circles. On a deal its steps tick done, and the next step moves to Now.'),
 'TheirSide':('Cards','Their side of a deal','The people on the other side, with the move for each (Call, Draft email) and the draft opening in place.'),
 'AskBar':('Chat','The ask bar on a page','The one chat bar: attach, @ to bring in a person or agent, voice. On Your Day it carries the questions you are likely to ask.'),
 'ChatHome':('Chat','Ask North, before you ask','The greeting, the one bar, and a few starting points; conversations on the left, found by the person\'s name.'),
 'ConversationList':('Chat','Conversations','Files, direct messages and North\'s threads, each a row; the open one filled, never outlined.'),
 'Composer':('Chat','The chat bar, typing','The same bar as everywhere else: same roundness, attach, voice, send.'),
 'Working':('Chat','North working','One line saying what North is doing, step by step, in place of the answer until it lands.'),
 'UserMessage':('Chat','What you asked','Your words in a quiet bubble on the right.'),
 'Thread':('Chat','An answer','A sentence or two, the chart it is about, and its row of moves; the main one on the left, the rest as icons on the right.'),
 'AnswerActions':('Chat','An answer\'s moves','The row under every answer: its one move on the left (a card\'s own button folds into it), then on the right, on one centre line, the agent who would have a take, Copy, Download, Share, Google Chat, Watch. Icons open up to say what they do on hover.'),
 'RoutineOffer':('Cards','A routine North offers','When you have asked for the same thing a few times, North offers to make it a routine, in the conversation where it noticed. Only you see it until you approve it.'),
 'Toast':('Chat','A toast','One small line in frosted glass when something lands; it leaves on its own.'),
 'MeetingCard':('Chat','A meeting North drafted','Ask North to book something and the meeting comes back drafted: when, who, what it is about. Change anything, then book it.'),
 'TaskCard':('Chat','A task for someone','Ask North to have someone do something: the ask, who, and when it is due, ready to send.'),
 'MessageCard':('Chat','A message North drafted','Tell someone something through North: the message, written as you, going to the conversation you already have with them.'),
 'AnswerWithTake':('Chat','An answer an agent has a take on','When an agent has something to add, its line sits under the answer: one underlined line, the whole line the tap.'),
 'GoogleChat':('Chat','Continue in Google Chat','Pick who to bring in, or a space; North carries the topic over.'),
 'TopBar':('Surfaces','The top of a phone page','The menu (or Back, on a page you went into) in the top-left circle, the page\'s tools top right, on one line. Only the phone has it; desktop has the sidebar.'),
 'Menu':('Surfaces','The phone\'s sidebar','The places first, large, then the teams, what\'s pinned and earlier chats. The page behind steps back (smaller, softly blurred, corners rounding); rows rise in one after another.'),
 'Sheet':('Surfaces','A phone\'s sheet','Over the page, which steps back the way it does for the menu: × in the top-left circle, a centred title, items as tiles, swipe down to close. Only the phone has sheets; desktop opens the thing itself.'),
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
FIRST={'Field':'Empty','Answer':'Answered','NeedsYou':'Rest','WorkList':'Rest','ChatBar':'Typing','Checkbox':'Rest','Heatmap':'Rest'}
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
