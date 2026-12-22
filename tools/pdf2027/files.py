# 손님이 책에서 저장할 파일 만들기: py files.py <out 폴더>  → save/book.pdf(줄인 A4), save/01.jpg…(폰 화면 크기, 장마다 한 장)
import shutil, sys
from pathlib import Path
import pymupdf
from playwright.sync_api import sync_playwright

d = Path(sys.argv[1]).resolve(); out = d / "save"
shutil.rmtree(out, ignore_errors=True); out.mkdir()
p = pymupdf.open(d / "book.pdf"); p.rewrite_images(dpi_threshold=160, dpi_target=150, quality=75); p.save(out / "book.pdf", garbage=4, deflate=True, clean=True)
with sync_playwright() as w:
    b = w.chromium.launch(channel="chrome")
    g = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2.5, reduced_motion="reduce").new_page()
    g.goto((d / "book-web.html").as_uri(), wait_until="networkidle"); g.evaluate("document.fonts.ready.then(() => 1)")
    g.add_style_tag(content=".bar{display:none!important}")
    if g.evaluate("[...document.images].some(i => !i.naturalWidth)"): sys.exit("그림이 덜 열렸습니다")
    s = g.locator(".page")
    for i in range(s.count()): s.nth(i).screenshot(path=str(out / f"{i + 1:02}.jpg"), type="jpeg", quality=82)
    print(f"저장용 파일: PDF {(out / 'book.pdf').stat().st_size // 1024}KB · 이미지 {s.count()}장 {sum(f.stat().st_size for f in out.glob('*.jpg')) // 1024}KB")
    b.close()
