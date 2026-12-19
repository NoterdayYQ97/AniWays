from fontTools.ttLib import TTFont
for fn in ['MiSans-Regular.ttf','MiSans-Medium.ttf','MiSans-Semibold.ttf','MiSans-Bold.ttf','MiSans-Heavy.ttf','MiSansVF.ttf']:
    f=TTFont('C:/Windows/Fonts/'+fn, lazy=True)
    names=f['name']
    def get(nid):
        for r in names.names:
            if r.nameID==nid:
                return r.toUnicode()
    fvar=f.get('fvar')
    axes=[(a.axisTag,a.minValue,a.defaultValue,a.maxValue) for a in fvar.axes] if fvar else None
    print(fn, '| family',get(1),'| sub',get(2),'| full',get(4),'| ps',get(6),'| weight', f['OS/2'].usWeightClass, '| axes', axes)
