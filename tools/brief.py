"""Recreate the English pitch using ReportLab and the recorded game frames."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.pdfmetrics import stringWidth
import sys
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
faces={}
fontdir=Path('/System/Library/Fonts/Supplemental')
for name,filename in [('Times-Roman','Times New Roman'),('Times-Bold','Times New Roman Bold'),('Helvetica','Arial'),('Helvetica-Bold','Arial Bold')]:
    face='Embedded'+name
    if (fontdir/(filename+'.ttf')).is_file():
        pdfmetrics.registerFont(TTFont(face,str(fontdir/(filename+'.ttf'))))
        faces[name]=face

root = Path(__file__).resolve().parents[1]
dest = Path(sys.argv[1]) if len(sys.argv) > 1 else root/'dist'/'Lost-Legion-Pitch.pdf'
dest.parent.mkdir(parents=True, exist_ok=True)
W,H = 1080,607.5
pdf = canvas.Canvas(str(dest),pagesize=(W,H),pageCompression=1,invariant=1)
pdf.setTitle('Lost Legion | Command the Ninth')
pdf.setAuthor('Jolly Chubby Studio')
pdf.setSubject('An original formation action game. Publisher review.')
ink='#0b1015'
ivory='#f8efdb'
gold='#e2ba79'
muted='#b5bec2'
line='#69573f'
red='#812f20'

def box(x,y,w,h,c,opacity=1):
    pdf.saveState()
    pdf.setFillColor(HexColor(c))
    if opacity!=1:pdf.setFillAlpha(opacity)
    pdf.rect(x,H-y-h,w,h,stroke=0,fill=1)
    pdf.restoreState()

def label(x,y,txt,size=11,c=gold,face='Helvetica-Bold',spacing=1.3,right=False,limit=None):
    face=faces.get(face,face)
    a=pdf.beginText()
    width=stringWidth(txt,face,size)+spacing*(len(txt)-1)
    if limit is not None and width>limit:print('TOO WIDE',width,limit,txt)
    if right:x-=width
    a.setTextOrigin(x,H-y)
    a.setCharSpace(spacing)
    a.setFont(face,size)
    a.setFillColor(HexColor(c))
    a.textOut(txt)
    a.setCharSpace(0)
    pdf.drawText(a)

def head(x,y,txt,size=41,c=ivory,limit=None):
    label(x,y,txt,size,c,'Times-Roman',0,limit=limit)

def body(x,y,lines,size=16,leading=23,c=muted,limit=None):
    for i,l in enumerate(lines):label(x,y+leading*i,l,size,c,'Helvetica',0,limit=limit)

def start(n,topic):
    box(0,0,W,H,ink)
    label(46,41,'LOST LEGION',13,gold,'Times-Bold',2.4)
    label(1034,41,topic,10,muted,right=True)
    box(46,58,988,.7,line)
    box(46,554,988,.7,line)
    label(46,581,'JOLLY CHUBBY STUDIO      /      PLAYABLE PROOF OF CONCEPT',9,muted)
    label(1034,581,'%02d   /   04'%n,10,gold,right=True)

def frame(name,x,y,w):
    h=w*9/16
    box(x-1,y-1,w+2,h+2,line)
    pdf.drawImage(str(root/'docs'/'frames'/(name+'.jpg')),x,H-y-h,w,h)
    return h

def between(x,y,length):
    box(x,y,length,.65,line)
    pdf.saveState()
    pdf.translate(x,H-y)
    pdf.rotate(45)
    pdf.setFillColor(HexColor(gold))
    pdf.rect(-2.6,-2.6,5.2,5.2,stroke=0,fill=1)
    pdf.restoreState()

pdf.drawImage(str(root/'art'/'originals'/'cover.png'),0,0,W,H)
box(0,0,W,H,'#02060b',.14)
box(0,H-52,W,52,'#05090e',.76)
label(56,58,'JOLLY CHUBBY STUDIO',12,gold,spacing=2.4)
label(56,162,'CALEDONIA    /    SECOND CENTURY AD',11,gold,spacing=1.8)
head(50,249,'LOST',98)
head(49,345,'LEGION',111)
between(57,375,405)
head(56,421,'Sixty soldiers. One command.',32)
body(56,463,['The Ninth is cut off in the north.','Lead its last sixty men home.'],17,24,ivory)
label(56,586,'ORIGINAL GAME PITCH     /     PLAYABLE PROOF OF CONCEPT',9,ivory)
label(1028,586,'TITLE ILLUSTRATION',9,muted,right=True)
pdf.showPage()

start(2,'THE PLAYER')
head(46,122,'What if you played as an entire formation?',43)
frame('Testudo',46,163,649)
label(726,181,'THE AMBUSH PASS',11)
head(726,222,'Look up.',32)
body(726,254,["The first warning comes from the", "cliffs. Archers raise their bows on", "both sides of the road."],16,22,limit=309)
head(726,351,'Give the order.',32)
body(726,383,["Press 2 or B. The rear rank turns", "its shields out. The files ahead lift", "theirs into a roof. You hear the volley", "strike its way across the formation."],16,22,limit=309)
label(726,486,'THE CAMERA STAYS WITH THE OPTIO',9.6,gold,spacing=1.05)
body(726,511,["The eagle marks the center as the ranks move."],13.4,18,ivory,limit=311)
label(46,542,'OFFSCREEN ENGINE RENDER     /     TESTUDO AT IMPACT',8.6,muted)
pdf.showPage()

start(3,'THE ESCALATION')
head(46,116,'The last threat is the one that counts.',41)
h=frame('Wedge',46,147,482)
frame('Storm',552,147,482)
label(46,147+h+26,'III    /    THE BURNING BRIDGE',10.3)
label(552,147+h+26,'V    /    SIGHT OF THE WALL',10.3)
body(46,475,['A wall of round shields blocks the bridge. Drive a wedge', 'through the center. Two waves later, archers draw you', 'into cover just as the cavalry comes through.'],15.6,22,ivory,limit=482)
body(552,475,['Riders peel away and axes rise behind them. Give the', 'shield wall order before the gold line empties. You have', '1.3 seconds from the final signal.'],15.6,22,ivory,limit=482)
label(1034,541,'OFFSCREEN ENGINE RENDERS',8.6,muted,right=True)
pdf.showPage()

start(4,'THE DEMO')
head(46,110,'Put the century in your hands.',41)
label(46,152,'KEYBOARD   /   XBOX LAYOUT',10.4)
body(46,181,['Choose Begin March. Watch the cliffs, the road and', 'the riders. A rout sends you back to wave one of this level.'],15,21,ivory,limit=438)
for i,(key,button,threat,order) in enumerate([('2','B','Archers','Testudo'),('3','X','Shield line','Wedge'),('4','Y','Cavalry','Spear brace'),('1','A','Berserkers','Shield wall')]):
    y=247+i*43
    box(46,y-21,419,.6,line)
    label(46,y+4,key+'    /    '+button,13,gold,spacing=.6)
    label(132,y+4,threat,15,muted,'Helvetica',0)
    head(295,y+5,order,20)
label(46,421,'SHIELD WALL FIRST FACES AXES IN LEVEL II',9.5,muted)
frame('Brace',498,144,536)
label(1034,462,'OFFSCREEN ENGINE RENDER     /     SPEAR BRACE IN THE FOG',8.6,muted,right=True)
between(46,460,419)
head(46,499,'The next test',24,gold)
body(225,493,['Build one production encounter with captured performances and recorded orders. On console,', 'test whether new players can see the feint and change formation in time without tutorial hints.'],15,22,ivory,limit=808)
pdf.showPage()
pdf.save()
