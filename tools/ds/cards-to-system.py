import json, os, re, html as H
import sys
T=os.environ.get('DS_TMP','.')+'/'
P=sys.argv[1].rstrip('/')+'/components/'
d=json.load(open(T+'cap2.json')); d['items']+=json.load(open(T+'cap3.json'))['items']; G=d['grain'].replace('<svg','<svg style="position:absolute;width:0;height:0" aria-hidden="true"',1)
head=open(P+'Card/preview.html').read(); head=head[head.index('<!doctype'):head.index('<body>')]
DOC={
 'NeedsYou':('Cards','What needs you, one card','Leadership\'s list of what needs them: each row opens in place inside the card (never a drawer), the main call on the left and everything else on the right.'),
 'YourWork':('Cards','What is yours and what an agent can take','Sam\'s Home: what only he can do, then what Riley, Orin or North can take, each with its one move. Hand them over takes all of the second group.'),
 'InProgress':('Cards','Things in motion, quiet','What is happening that does not need you: who is on it, one line of where it is, a tick meter. Done items say so and clear.'),
 'MonthSoFar':('Cards','The month against its pace','The number you are measured by, big, over the month so far against the salmon pace line and target.'),
 'GoalTiles':('Cards','Q4 goals as tiles','Each goal a tile: what it is, where it stands, a bar with the pace dot, the call in the foot. Opens in place in its grid.'),
 'Calendar':('Cards','Your Day\'s calendar','The month on the left, the day on the right; meetings as filled blocks, no left accent bar.'),
 'WorkInProgress':('Cards','Work in progress','The Work page\'s running list: a thumbnail, what it is, who asked and where it is.'),
 'WorkRows':('Lists','Work rows','Suggested work as rows: thumbnail, title, kind, what it is about, when, and who has it.'),
 'AgentCard':('Cards','An agent','An agent\'s face, name and what it does.'),
 'Conversations':('Lists','Conversations about a page','The threads tied to what you are looking at, newest first.'),
 'DeckCard':('Cards','The team\'s deck','The deck everyone works from, with when it last changed.'),
 'FileTiles':('Cards','Files as tiles','A file is a thumbnail and its name; its action, when it has one, is part of the same card.'),
 'DeckCover':('Cards','A deck cover','A deck at a glance before you open it.'),
 'DealSteps':('Lists','Steps to close','A deal\'s steps you tick done and can untick.'),
 'TheirSide':('Cards','Their side of a deal','The people on the other side, with the move for each (Call, Draft email) and the draft opening in place.'),
 'AskBar':('Chat','The ask bar on a page','The one chat bar: attach, @ to bring in a person or agent, voice. On Your Day it carries the questions you are likely to ask.'),
 'ChatHome':('Chat','Ask North, before you ask','The greeting, the one bar, and a few starting points; conversations on the left, found by the person\'s name.'),
 'ConversationList':('Chat','Conversations','Files, direct messages and North\'s threads, each a row; the open one filled, never outlined.'),
 'Composer':('Chat','The chat bar, typing','The same bar as everywhere else: same roundness, attach, voice, send.'),
 'Working':('Chat','North working','One line saying what North is doing, step by step, in place of the answer until it lands.'),
 'UserMessage':('Chat','What you asked','Your words in a quiet bubble on the right.'),
 'Thread':('Chat','An answer','A sentence or two, the chart it is about, and its row of moves; the main one on the left, the rest as icons on the right.'),
 'AnswerActions':('Chat','An answer\'s moves','The one call on the left (Add to sync), the sub actions as icons on the right, on one centre line.'),
 'RoutineOffer':('Cards','A routine North offers','When you have asked for the same thing a few times, North offers to make it a routine, in the conversation where it noticed. Only you see it until you approve it.'),
 'Toast':('Chat','A toast','One small line in frosted glass when something lands; it leaves on its own.'),
 'MeetingCard':('Chat','A meeting North drafted','Ask North to book something and the meeting comes back drafted: when, who, what it is about. Change anything, then book it.'),
 'TaskCard':('Chat','A task for someone','Ask North to have someone do something: the ask, who, and when it is due, ready to send.'),
 'MessageCard':('Chat','A message North drafted','Tell someone something through North: the message, written as you, going to the conversation you already have with them.'),
 'AnswerWithTake':('Chat','An answer an agent has a take on','When an agent has something to add, its line sits under the answer: one underlined line, the whole line the tap.'),
 'GoogleChat':('Chat','Continue in Google Chat','Pick who to bring in, or a space; North carries the topic over.'),
 'PeopleThread':('Chat','People in the chat','A conversation with teammates in the same chat: names, faces, and North when it is asked in.'),
}
merged={}
for it in d['items']:
  if not it['states']: continue
  m=merged.setdefault(it['name'],{'where':it['where'],'states':[]}); m['states']+=it['states']
written=[]
for n,m in merged.items():
  grp,sub,desc=DOC[n]
  blocks=''.join(f'<div class="ds-blk"><p class="ds-cap"><b>{H.escape(s["label"])}</b> · {H.escape(m["where"])}</p>{s["html"]}</div>' for s in m['states'])
  height=sum(s['h'] for s in m['states'])+len(m['states'])*56+60
  width=1168  # wider than the app's 960px phone breakpoint, or the cards render in their phone layout
  out=f'<!-- @dsCard group="{grp}" height={height} width={width} subtitle="{H.escape(sub)}" -->\n'+head+'<body>\n'+G+blocks+'\n</body>\n</html>\n'
  os.makedirs(P+n,exist_ok=True); open(P+n+'/preview.html','w').write(out)
  states=', '.join(s['label'] for s in m['states'])
  open(P+n+'/README.md','w').write(f"# {n}\n\n{desc}\n\n- **Where:** {m['where']}.\n- **States shown:** {states}.\n- Captured from the prototype as it renders today, so it is the product's own markup and styles. Change it in the app and re-capture; never redraw it here.\n")
  written+= [f'project/components/{n}/preview.html', f'project/components/{n}/README.md']
json.dump(written,open(T+'written.json','w')); print(len(merged),'components', len(written),'files')

import re as _re
w=P+'Working/preview.html'
if os.path.exists(w):
  x=open(w).read(); x=_re.sub(r'height=\d+ ','height=150 ',x,count=1); x=_re.sub(r'height: \d+px','height: auto',x,count=1); open(w,'w').write(x)
