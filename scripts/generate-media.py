#!/usr/bin/env python3
"""Generate deterministic responsive WebP derivatives. Originals are never modified."""
from pathlib import Path
import hashlib, json, math, io
from PIL import Image, ImageOps, ImageChops, ImageStat

root = Path(__file__).resolve().parents[1]
public = root / "public"
sources = sorted(p for p in (public / "assets").rglob("*") if p.suffix.lower() in {".jpg", ".jpeg", ".png"})
out = public / "media"
out.mkdir(exist_ok=True)
manifest = {}
for src in sources:
    raw = src.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()[:12]
    with Image.open(src) as opened:
        image = ImageOps.exif_transpose(opened).convert("RGBA" if "A" in opened.getbands() or "transparency" in opened.info else "RGB")
    w,h = image.size
    is_logo = src.suffix.lower() == ".png"
    sizes = [160, 320, 640, 960, 1280, 1600] if is_logo else ([320, 640, 960, 1280, 1600] if src.parent.name != "menu" else [320, 640, 960, 1280])
    widths = sorted(set(min(w, n) for n in sizes))
    variants = []
    for width in widths:
        height = round(h * width / w)
        resized = image.resize((width, height), Image.Resampling.LANCZOS) if width != w else image
        result = io.BytesIO()
        resized.save(result, "WEBP", lossless=is_logo, quality=90 if not is_logo else 100, method=6, exact=True)
        data = result.getvalue()
        # A lossy derivative must retain high fidelity at its delivered dimensions.
        if not is_logo:
            decoded = Image.open(io.BytesIO(data)).convert("RGB")
            rms = ImageStat.Stat(ImageChops.difference(resized, decoded)).rms
            mse = sum(v*v for v in rms)/3
            psnr = 99 if mse == 0 else 20 * math.log10(255 / math.sqrt(mse))
            if psnr < 35:
                result = io.BytesIO()
                resized.save(result, "WEBP", quality=95, method=6)
                data = result.getvalue()
                decoded = Image.open(io.BytesIO(data)).convert("RGB")
                rms = ImageStat.Stat(ImageChops.difference(resized, decoded)).rms
                mse = sum(v*v for v in rms)/3
                psnr = 99 if mse == 0 else 20 * math.log10(255 / math.sqrt(mse))
            if psnr < 35:
                continue
        else:
            decoded = Image.open(io.BytesIO(data)).convert(image.mode)
            if image.mode == "RGBA":
                # RGB under fully transparent pixels does not affect compositing.
                assert resized.getchannel("A").tobytes() == decoded.getchannel("A").tobytes(), str(src)
                for background in ("black", "white"):
                    a = Image.new("RGB", resized.size, background); a.paste(resized, mask=resized.getchannel("A"))
                    b = Image.new("RGB", decoded.size, background); b.paste(decoded, mask=decoded.getchannel("A"))
                    assert a.tobytes() == b.tobytes(), str(src)
            else:
                assert resized.tobytes() == decoded.tobytes(), str(src)
            psnr = 99
        if len(data) >= len(raw):
            continue
        filename = f"{src.stem}-{digest}-{width}.webp"
        (out / filename).write_bytes(data)
        variants.append({"src": "/media/" + filename, "width": width, "height": height, "bytes": len(data), "psnr": round(psnr, 2)})
    key = "/" + src.relative_to(public).as_posix()
    manifest[key] = {"width": w, "height": h, "bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest(), "variants": variants}
    print(key, f"{w}x{h}", len(raw), [(v["width"],v["bytes"]) for v in variants])
assert len(manifest) >= 15
used = {v["src"].split("/")[-1] for item in manifest.values() for v in item["variants"]}
for stale in out.glob("*.webp"):
    if stale.name not in used:
        stale.unlink()
(root / "src/data/optimized-images.json").write_text(json.dumps(manifest, indent=2) + "\n")
print("Generated",len(used),"variants from",len(manifest),"originals")
