"""capture.py: take the screenshots the promo video shows, from the live sites.

    python3 -I media/promo-30s/capture.py

Writes small JPEGs to media/promo-30s/img/. Run it again to refresh them when the
sites change. Needs Playwright with Chromium (the mkdocs conda env has it).
"""
import asyncio
import pathlib

from playwright.async_api import async_playwright

HERE = pathlib.Path(__file__).resolve().parent
IMG = HERE / "img"
BOOK = "https://dmccreary.github.io/microsims"
SEARCH = "https://dmccreary.github.io/search-microsims/search/demo.html"

SIMS = [  # (file, url, viewport, seconds to let it run)
    ("bouncing-ball", f"{BOOK}/microsims-old/bouncing-ball/main.html", (640, 480), 1.2),
    ("projectile-motion", f"{BOOK}/microsims-old/projectile-motion/main.html", (720, 560), 2.5),
]


async def shot(page, name, **kw):
    await page.screenshot(path=str(IMG / f"{name}.jpg"), type="jpeg", quality=84, **kw)
    print("wrote", IMG / f"{name}.jpg")


async def main():
    IMG.mkdir(exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for name, url, (w, h), wait in SIMS:
            ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2)
            page = await ctx.new_page()
            await page.goto(url, wait_until="networkidle")
            await page.wait_for_timeout(wait * 1000)
            await shot(page, name)
            await ctx.close()

        # the faceted search: the full list, then narrowed by three facets
        ctx = await b.new_context(viewport={"width": 1100, "height": 820}, device_scale_factor=2)
        page = await ctx.new_page()
        await page.goto(SEARCH, wait_until="networkidle")
        await page.wait_for_timeout(1500)
        await shot(page, "search-all")
        for label in FILTERS:
            await page.locator("label", has_text=label).first.click()
            await page.wait_for_timeout(600)
            print("after", label, ":", await page.evaluate(COUNT_JS))
        await page.evaluate("window.scrollTo(0, 0)")
        await shot(page, "search-filtered")
        await page.get_by_text("Similar MicroSims").first.click()
        await page.wait_for_timeout(1500)
        await shot(page, "search-similar")
        await ctx.close()
        await b.close()


FILTERS = ["physics", "Apply"]  # a subject, then a Bloom's level
COUNT_JS = "() => (document.body.innerText.match(/(\\\\d+) MicroSims? found/) || [])[1]"

if __name__ == "__main__":
    asyncio.run(main())
