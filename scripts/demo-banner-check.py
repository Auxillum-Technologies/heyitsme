"""Browser check: the /c/demo banner and its template tabs show above the aurora backdrop and take clicks.
Needs Python Playwright. Usage: python scripts/demo-banner-check.py [BASE_URL] [SCREENSHOT_DIR]
Exits 1 when any check fails."""
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000"
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
VIEWPORTS = {"desktop": (1366, 900), "phone": (390, 844)}
failures = []


def ok(name, cond, detail=""):
    print(("PASS " if cond else "FAIL ") + name + (f" - {detail}" if detail else ""))
    if not cond:
        failures.append(name)


# For each banner part, ask the browser which element is painted on top at its centre.
# The aurora has pointer-events: none, so hit testing skips it. Make it hit-testable for the probe only,
# so elementFromPoint reports true paint order, then restore it.
TOP_AT_CENTRE = """sel => {
  const aurora = document.querySelector('.lx-aurora');
  if (aurora) aurora.style.pointerEvents = 'auto';
  const out = [...document.querySelectorAll(sel)].map(el => {
  const r = el.getBoundingClientRect();
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { text: el.textContent.trim(), onTop: !!hit && (hit === el || el.contains(hit)),
           hit: hit ? hit.className || hit.tagName : null };
  });
  if (aurora) aurora.style.pointerEvents = '';
  return out;
}"""

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, (w, h) in VIEWPORTS.items():
        pg = b.new_page(viewport={"width": w, "height": h})
        pg.goto(f"{BASE}/c/demo")
        pg.wait_for_selector(".lx-demo-banner a")
        pg.wait_for_timeout(1200)
        if SHOTS:
            pg.screenshot(path=f"{SHOTS}/demo-{name}.png")
        for item in pg.evaluate(TOP_AT_CENTRE, ".lx-demo-banner > span, .lx-demo-banner a"):
            ok(f"{name}: '{item['text']}' painted on top", item["onTop"], f"top element={item['hit']}")
        # A real mouse click lands on whatever is painted on top, so it proves each tab takes the click.
        for tab in ["business", "services", "professional"]:
            try:
                pg.click(f".lx-demo-banner a[href$='template={tab}']", timeout=3000)
                pg.wait_for_url(f"**template={tab}", timeout=5000)
                pg.wait_for_selector(".lx-demo-banner a")
                ok(f"{name}: {tab} tab click opens template={tab}", True)
            except Exception as e:
                ok(f"{name}: {tab} tab click opens template={tab}", False, str(e).splitlines()[0])
        pg.close()
    b.close()

sys.exit(1 if failures else 0)
