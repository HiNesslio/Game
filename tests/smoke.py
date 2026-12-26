"""Run the actual game in Chromium. No test-only runtime hooks on the published page."""
import os
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3000/"


def exercise(page):
    page.set_default_timeout(12000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto(url)
    check = page.evaluate
    wait = page.wait_for_function
    wait("maps.every(m => m.complete && m.naturalWidth > 0)")
    check("document.fonts.ready")
    assert check("hero.weapon === 'great' && document.querySelectorAll('#art').length === 1")
    # Let the enemies act without sending any touch, pointer or keyboard events.
    wait("started && hero.hp < hero.max")
    page.tap("#weapon")
    assert check("menu==='weapons' && !document.querySelector('[data-do^=equip]')")
    page.keyboard.press("2")
    assert check("menu==='weapons' && hero.weapon==='great'")
    page.tap(".close")
    check("reset()")
    page.tap("#dash")
    page.tap("#attack")
    wait("hero.link > 0")
    page.tap("#skill")
    wait("hero.linked && hero.energy < 50")
    page.tap("#attack")
    page.tap("#attack")
    assert check("visualViewport.scale === 1")
    wait("menu === 'chest'")
    page.tap(".chestFrame")
    wait("menu === 'loot'")
    assert check("treasure.id==='katana' && hero.weapon==='great'")
    page.keyboard.press("2")
    assert check("menu==='level' && hero.weapon==='katana'")
    page.tap("[data-do=pick0]")
    assert check("room===1 && !menu")
    page.keyboard.down("i")
    wait("hero.phase==='charge' && hero.progress===1")
    page.keyboard.up("i")
    wait("hero.artCD>0 && hero.level===3")
    page.tap("#manual")
    assert check("menu==='moves' && modal.getBoundingClientRect().height < innerHeight")
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_selector("#rotate", state="visible")
    page.set_viewport_size({"width": 844, "height": 390})
    page.tap("[data-do=close]")
    assert check((root / "tests" / "combat.js").read_text())
    assert not errors, errors
    print("PASS: autonomous enemies, multi-tap, chest, controls, 12 combinations, timing, bosses and routes")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"))
    try:
        exercise(browser.new_page(viewport={"width": 844, "height": 390}, has_touch=True, is_mobile=True))
    finally:
        browser.close()
