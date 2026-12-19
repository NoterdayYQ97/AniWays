import sys
sys.path.insert(0, r'C:\Users\33874\Documents\AniWays\research\pydeps')
from fontTools.ttLib import TTFont
src=r'C:\Users\33874\AppData\Local\Microsoft\Windows\Fonts\MiSansVF.ttf'
dst=r'C:\Users\33874\Documents\AniWays\AniWays-v0.01\fonts\MiSansVF.woff2'
import os
os.makedirs(os.path.dirname(dst), exist_ok=True)
f=TTFont(src, lazy=False)
f.flavor='woff2'
f.save(dst)
print('saved', dst, os.path.getsize(dst))
