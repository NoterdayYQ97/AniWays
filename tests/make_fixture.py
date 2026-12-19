from PIL import Image, ImageDraw
im=Image.new('RGB',(240,160),'#13202b')
d=ImageDraw.Draw(im); d.ellipse((40,20,200,140), fill='#ff9a45'); d.rectangle((95,60,145,110), fill='#5eead4')
im.save(r'C:\Users\33874\Documents\AniWays\AniWays-v0.01\tests\fixture.png')
print('fixture ok')