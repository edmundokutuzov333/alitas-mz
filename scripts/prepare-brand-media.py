#!/usr/bin/env python3
"""Preserve supplied PNG masters and generate pixel-verified display derivatives."""
from pathlib import Path
from PIL import Image, ImageOps
import hashlib, io, json
root=Path(__file__).resolve().parents[1]
public=root/"public"
out=public/"brand"
out.mkdir(exist_ok=True)
sources={
 "logo":("Logótipo principal Alitas.png",[120,160,240,320,480,640,960,1280,1600]),
 "halal":("Selo de certificação Halal.png",[64,128,224,288,448,576,864]),
 "emblem":("Favicon Alitas.png",[48,96,192,384,640]),
}
manifest={}
for name,(filename,widths) in sources.items():
 source=public/"newlogos"/filename
 raw=source.read_bytes()
 canonical=out/(name+".png")
 assert canonical.read_bytes()==raw, "Master alias must be byte-identical: "+name
 digest=hashlib.sha256(raw).hexdigest()
 with Image.open(source) as original:
  assert original.format=="PNG",name
  im=ImageOps.exif_transpose(original).convert("RGBA")
 w,h=im.size
 assert im.getchannel("A").getextrema()[0]<255, "Expected transparent master: "+name
 variants=[]
 for width in sorted(set(min(w,x) for x in widths)):
  height=max(1,round(h*width/w))
  resized=im.resize((width,height),Image.Resampling.LANCZOS) if width!=w else im
  buf=io.BytesIO()
  resized.save(buf,"WEBP",lossless=True,quality=100,method=6,exact=True)
  data=buf.getvalue()
  decoded=Image.open(io.BytesIO(data)).convert("RGBA")
  assert decoded.getchannel("A").tobytes()==resized.getchannel("A").tobytes(),name
  for bg in ("black","white"):
   a=Image.new("RGBA",resized.size,bg);a.alpha_composite(resized)
   b=Image.new("RGBA",decoded.size,bg);b.alpha_composite(decoded)
   assert a.tobytes()==b.tobytes(),name
  if len(data)>=len(raw):continue
  variant=out/f"{name}-{digest[:12]}-{width}.webp"
  variant.write_bytes(data)
  variants.append({"src":"/brand/"+variant.name,"width":width,"height":height,"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest()})
 manifest[name]={"src":"/brand/"+canonical.name,"original":"newlogos/"+filename,"width":w,"height":h,"bytes":len(raw),"sha256":digest,"variants":variants}
 if name=="emblem":
  # Favicon canvas is square; contain the entire mark, without clipping or recoloring.
  for size in (32,48,180):
   icon=Image.new("RGBA",(size,size),(0,0,0,0))
   mark=ImageOps.contain(im,(size,size),Image.Resampling.LANCZOS)
   icon.alpha_composite(mark,((size-mark.width)//2,(size-mark.height)//2))
   path=out/f"favicon-{size}.png"
   icon.save(path,optimize=True)
   manifest[name].setdefault("icons",[]).append({"src":"/brand/"+path.name,"width":size,"height":size,"sha256":hashlib.sha256(path.read_bytes()).hexdigest()})
 print(name,w,h,len(raw),[(x["width"],x["bytes"]) for x in variants],flush=True)
(root/"src/data/brand-media.json").write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
