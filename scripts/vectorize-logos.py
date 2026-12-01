#!/usr/bin/env python3
"""Trace original brand artwork into real SVG paths, with quantitative render comparison."""
from pathlib import Path
import json, io, math, gzip, hashlib, xml.etree.ElementTree as ET
from PIL import Image, ImageChops, ImageStat, ImageDraw, ImageFilter
import vtracer, cairosvg
ROOT=Path(__file__).resolve().parents[1]
PUBLIC=ROOT/"public"
OUT=PUBLIC/"vectors"
OUT.mkdir(exist_ok=True)
REPORT=ROOT/"vector-reports"
REPORT.mkdir(exist_ok=True)
SOURCES={"logo":"assets/logo.png","halal":"assets/halal.png","favicon":"favicon.png","star-emblem":"site-assets/40b701737a254a37-18b798f36d3d777f5b6b18d86206a680.png"}
# Stacked contours retain small lettering, color boundaries and original gradients
# as nested vector regions. No substitute typefaces or raster embeds.
OPTIONS=[(480,5,12,3,4,0),(640,5,12,3,4,0),(960,5,12,4,4,0),(640,6,16,3,4,0),(640,6,8,2,3,0),(960,6,16,4,4,0),(640,7,8,2,3,48),(960,7,8,3,4,64),(640,8,6,1,2,96),(480,8,8,1,2,64),(960,6,12,3,3,96),(960,7,6,2,3,128)]
def compare(a,b):
    vals=[]
    for bg in ["#0d0c0c","#ffffff"]:
        x=Image.new("RGBA",a.size,bg); x.alpha_composite(a)
        y=Image.new("RGBA",b.size,bg); y.alpha_composite(b)
        rms=ImageStat.Stat(ImageChops.difference(x.convert("RGB"),y.convert("RGB"))).rms
        mse=sum(r*r for r in rms)/3
        vals.append(99 if mse==0 else 20*math.log10(255/math.sqrt(mse)))
    return min(vals)
def render(svg,w,h):
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg,output_width=w,output_height=h))).convert("RGBA")
manifest={}
for name,relative in SOURCES.items():
    source=PUBLIC/relative
    original=Image.open(source).convert("RGBA")
    w,h=original.size
    widths=sorted(set([min(w,160),min(w,320),min(w,640),min(w,960)]))
    # Include exact original aspect and all relevant display scales.
    targets=[(ww,max(1,round(ww*h/w))) for ww in widths]
    candidates=[]
    # vtracer consumes the original pixels; no generative model involved.
    for work_width,precision,difference,speckle,length,palette in OPTIONS:
        try:
            temp=REPORT/"candidate.svg"
            work=REPORT/"work.png"
            ww=min(w,work_width); wh=max(1,round(h*ww/w))
            im=original.resize((ww,wh),Image.Resampling.LANCZOS)
            if palette: im=im.quantize(colors=palette,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).convert("RGBA")
            im.save(work)
            vtracer.convert_image_to_svg_py(str(work),str(temp),colormode="color",hierarchical="stacked",mode="spline",filter_speckle=speckle,color_precision=precision,layer_difference=difference,corner_threshold=60,length_threshold=length,max_iterations=10,splice_threshold=45,path_precision=3)
            data=temp.read_bytes()
            temp.unlink();work.unlink()
            root=ET.fromstring(data)
            assert root.tag.endswith("svg")
            assert not any(x.tag.split("}")[-1] in {"image","text","foreignObject","script"} for x in root.iter())
            root.set("viewBox",f"0 0 {ww} {wh}")
            root.set("width",str(w)); root.set("height",str(h))
            ET.register_namespace("","http://www.w3.org/2000/svg")
            data=ET.tostring(root,encoding="utf-8")
            scores=[compare(original.resize((ww,hh),Image.Resampling.LANCZOS),render(data,ww,hh)) for ww,hh in targets]
            compressed=len(gzip.compress(data))
            score=min(scores)
            record={"trace_width":ww,"palette":palette,"precision":precision,"difference":difference,"speckle":speckle,"length":length,"bytes":len(data),"gzip":compressed,"psnr":[round(x,2) for x in scores],"min":round(score,2),"paths":sum(x.tag.endswith("path") for x in root.iter())}
            print(name, json.dumps(record),flush=True)
            candidates.append((record,data))
        except Exception as exc:
            print(name,"candidate error",str(exc),flush=True)
    if not candidates:
        print("REJECTED",name,"no valid paths",flush=True)
        continue
    # Avoid unusually large path sets; use highest fidelity within the budget,
    # not merely the smallest file. If none pass, preserve source and fail.
    eligible=[(r,d) for r,d in candidates if r["gzip"]<=350000 and r["bytes"]<=1200000 and r["min"]>=23 and r["paths"]>0]
    if not eligible:
        print("REJECTED",name,"no candidate meets fidelity/size gates",flush=True)
        continue
    peak=max(r["min"] for r,d in eligible)
    chosen,data=min([(r,d) for r,d in eligible if r["min"]>=peak-.45],key=lambda x:x[0]["gzip"])
    output=OUT/(name+".svg");output.write_bytes(data)
    manifest["/"+relative]={"src":"/vectors/"+output.name,"width":w,"height":h,"source_sha256":hashlib.sha256(source.read_bytes()).hexdigest(),"source_bytes":source.stat().st_size,**chosen}
    ww=min(w,960);hh=max(1,round(ww*h/w))
    a=original.resize((ww,hh),Image.Resampling.LANCZOS);b=render(data,ww,hh)
    canvas=Image.new("RGB",(ww*2+30,hh+46),"#202020");draw=ImageDraw.Draw(canvas)
    draw.text((10,10),"ORIGINAL",fill="white");draw.text((ww+20,10),"VECTOR SVG",fill="white")
    canvas.paste(a,(10,35),a);canvas.paste(b,(ww+20,35),b)
    canvas.save(REPORT/(name+"-comparison.png"))
    print("SELECTED",name,json.dumps(chosen),flush=True)
assert manifest, "No logo satisfied the quality requirements"
(ROOT/"src/data/vector-images.json").write_text(json.dumps(manifest,indent=2)+"\n")
(REPORT/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
