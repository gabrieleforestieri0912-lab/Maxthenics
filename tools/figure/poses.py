"""Pose (angoli in gradi). pitch: 0 in piedi, 90 prono, -90 supino, 180 a testa in giu'."""
OVER = (0, 0, 1)     # presa prona alla sbarra (asse X), palmo lontano dal viso
IN = (-1, 0, 0)      # presa neutra su parallele (asse Z)
P = {
 'hang':      dict(pitch=0, flex=180, abd=-3, twist=70, palm=OVER, scapup=.045, nk=6, hf=2, an=55),
 'active':    dict(pitch=-9, lum=0, flex=171, abd=-3, twist=70, palm=OVER, scapup=-.01, nk=2, hf=6, an=60),
 'fl_tuck':   dict(pitch=-88, lum=12, tho=10, flex=100, abd=-2, twist=60, palm=(0,-1,0), scapup=-.02, nk=12, hd=8, hf=122, ha=4, kn=128, an=55),
 'fl_adv':    dict(pitch=-88, lum=2, tho=4, flex=97, abd=-2, twist=60, palm=(0,-1,0), scapup=-.02, nk=10, hd=8, hf=88, ha=4, kn=96, an=55),
 'fl_strad':  dict(pitch=-89, flex=95, abd=-2, twist=60, palm=(0,-1,0), scapup=-.02, nk=10, hd=8, hf=2, ha=36, kn=0, an=65),
 'fl_full':   dict(pitch=-90, flex=94, abd=-2, twist=60, palm=(0,-1,0), scapup=-.02, nk=8, hd=8, hf=0, ha=1, kn=0, an=68),
 'lsit':      dict(pitch=-4, lum=6, flex=-6, abd=4, twist=0, palm=IN, scapup=-.045, nk=4, hf=88, ha=2, an=68),
 'pl_tuck':   dict(pitch=84, lum=14, tho=12, flex=56, abd=-3, twist=10, palm=IN, scapfwd=.03, nk=-22, hd=-14, hf=128, ha=18, kn=126, an=60),
 'pl_strad':  dict(pitch=90, lum=2, tho=6, flex=50, abd=-3, twist=10, palm=IN, scapfwd=.03, nk=-22, hd=-16, hf=0, ha=38, kn=0, an=68),
 'pl_full':   dict(pitch=91, lum=2, tho=6, flex=47, abd=-3, twist=10, palm=IN, scapfwd=.03, nk=-22, hd=-16, hf=0, ha=1, kn=0, an=68),
 'hs':        dict(pitch=180, flex=178, abd=-1, twist=40, palm=IN, scapup=.045, nk=-14, hd=-12, hf=0, ha=1, an=68),
 # solo per le copertine
 'hollow':    dict(pitch=-76, lum=14, tho=16, flex=168, abd=-2, twist=60, palm=IN, nk=16, hd=10, hf=22, ha=1, an=66),
 'pullup':    dict(pitch=-8, tho=-4, hand=(.13, .11, .17), pole=(.7, -1, -.15), palm=(0, 0, 1), hdir=(0, 1, .1), scapup=-.03, nk=-4, hd=-6, hf=14, ha=3, kn=62, an=50),
 'lean':      dict(pitch=80, lum=2, tho=4, flex=62, abd=-3, twist=10, palm=IN, scapfwd=.03, nk=-18, hd=-14, hf=0, ha=2, an=-14),
 'back':      dict(pitch=92, flex=-88, abd=4, twist=-40, palm=(0, -1, 0), nk=-10, hd=-10, hf=0, ha=1, an=68),
 'flag':      dict(roll=90, tho=0, handL=(-.40, .37, .02), poleL=(0, 1, -.2), handR=(.40, -.42, .02), poleR=(0, -1, -.2), hdirL=(-1, .25, 0), hdirR=(1, -.25, 0), palmL=(0, 0, 1), palmR=(0, 0, 1), scapup=.02, nk=0, hd=4, hf=0, ha=2, an=66),
 'dragon':    dict(pitch=-122, lum=0, tho=4, hand=(-.05, .02, -.25), pole=(.35, 1, .1), palm=(0, 1, 0), hdir=(0, -.35, -1), nk=16, hd=14, hf=0, ha=1, an=66),
 'squat':     dict(pitch=22, lum=4, tho=-10, flex=186, abd=-22, twist=70, palm=(0, 0, 1), scapup=.02, nk=-4, hd=-4, hf=128, ha=20, hr=18, kn=136, an=-26),
 'dip':       dict(pitch=26, lum=2, tho=2, hand=(.05, -.20, -.02), pole=(.15, .4, -1), palm=IN, hdir=(0, -1, .05), scapup=-.02, nk=-8, hd=-8, hf=10, ha=3, kn=82, an=40),
 'cross':     dict(pitch=0, lum=2, tho=0, flex=0, abd=88, twist=0, palm=(0, -1, 0), scapup=-.03, nk=2, hd=2, hf=2, ha=1, an=66),
 'rest':      dict(pitch=0, flex=115, abd=3, twist=40, palm=(-.7, -.6, .3), hf=35, ha=12, kn=45, an=35),
}
