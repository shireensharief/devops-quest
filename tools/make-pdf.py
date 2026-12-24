"""Print the study PDFs into pdf/. Only pages that changed are printed again.

    python3 tools/make-pdf.py        (needs node and Playwright)
"""
import html, json, pathlib, subprocess
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "pdf"
MAN = OUT / "manifest.json"
files = json.loads(subprocess.run(["node", str(ROOT / "tools" / "pdf-page.js")], check=True, capture_output=True, text=True).stdout)
old = json.loads(MAN.read_text()) if MAN.exists() else {}
todo = [f for f in files if old.get(f["path"]) != f["hash"] or not (OUT / f["path"]).exists()]
(OUT / "lesson").mkdir(parents=True, exist_ok=True)


def work(part):
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        for f in part:
            pg.set_content(f["html"], wait_until="load")
            pg.evaluate("document.fonts.ready.then(() => 1)")
            assert pg.evaluate("document.fonts.check('600 12px Figtree')"), "font did not load"
            pg.pdf(path=str(OUT / f["path"]), prefer_css_page_size=True, print_background=True, display_header_footer=True, header_template="<span></span>",
                   footer_template=f'<div style="font:8px Helvetica;color:#4C6470;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>DevOps Quest: {html.escape(f["title"])}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>')
        b.close()
    return part


with ThreadPoolExecutor(3) as ex:
    for part in ex.map(work, [todo[k::3] for k in range(3) if todo[k::3]]):
        for f in part:
            old[f["path"]] = f["hash"]
keep = {f["path"] for f in files}
for x in OUT.rglob("*.pdf"):
    if str(x.relative_to(OUT)) not in keep:
        x.unlink()
MAN.write_text(json.dumps({k: old[k] for k in sorted(keep)}, indent=0))
print(f"{len(todo)} printed, {len(files)} in total, {sum(x.stat().st_size for x in OUT.rglob('*.pdf')) / 1e6:.1f} MB")
