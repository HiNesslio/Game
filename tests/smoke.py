"""Run the actual game in Chromium. No test-only runtime hooks on the published page."""
import os
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3000/"


def exercise(page):
    page.set_default_timeout(23000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto(url)
    check = page.evaluate
    wait = page.wait_for_function
    wait("maps.every(m => m.complete && m.naturalWidth > 0)")
    check("document.fonts.ready")
    assert check("hero.weapon === 'great' && hero.school===3 && !hero.seals.some(Boolean)")
    # Do not send any input until an enemy has actually landed a hit.
    wait("started && hero.hp < hero.max")
    page.tap("#weapon")
    assert check("menu==='weapons' && !document.querySelector('[data-do^=equip]')")
    page.keyboard.press("2")
    assert check("menu==='weapons' && hero.weapon==='great'")
    page.tap(".close")
    page.tap("#school")
    assert check("menu==='schools' && !document.querySelector('[data-do^=seal]')")
    page.tap(".close")
    check("reset()")
    page.tap("#skill")
    assert check("hero.phase!=='skill'")
    page.tap("#dash")
    page.tap("#attack")
    wait("hero.link > 0")
    page.tap("#attack")
    page.tap("#attack")
    assert check("visualViewport.scale === 1")
    check("enemies.forEach(e=>hit(e,10000,0))")
    wait("menu==='essence'")
    page.tap("[data-do^=seal] >> nth=0")
    assert check("wave===1 && hero.school===sealChoices[0] && hero.energy===100")
    page.tap("#skill")
    wait("hero.energy<50")
    check("()=>{enter(1);finishRoom()}")
    page.tap(".chestFrame")
    wait("menu === 'loot'")
    assert check("treasure.id==='katana' && hero.weapon==='great'")
    page.tap("[data-do=take]")
    assert check("menu==='level' && hero.weapon==='katana'")
    check("()=>{save.gold=500;openMenu('level')}")
    page.tap("[data-do=reroll]")
    assert check("save.gold===468 && redraws===1")
    page.tap("[data-do=pick0]")
    assert check("menu==='route' && hero.moves.size===1")
    page.tap("[data-do=rest]")
    assert check("room===2 && !menu && !elite && $('#parry').hidden")
    check("enemies.forEach(e=>e.ice=5)")
    page.tap("#art")
    wait("hero.parryCD>0 && hero.phase==='idle'")
    assert check("!hero.parries && enemies.every(e=>e.hp===e.max)")
    check("finishRoom()")
    page.tap("[data-do=pick0]")
    page.tap("[data-do=stock0]")
    assert check("menu==='market' && hero.forge===1 && save.gold===384")
    page.tap("[data-do=leave]")
    assert check("room===3 && !menu")
    page.tap("#manual")
    assert check("menu==='moves' && modal.getBoundingClientRect().height < innerHeight")
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_selector("#rotate", state="visible")
    page.set_viewport_size({"width": 844, "height": 390})
    page.tap("[data-do=pause]")
    page.tap("[data-do=confirm]")
    page.tap("[data-do=hard]")
    assert check("hero.hard && !hero.moves.size && lines.length===4 && save.gold===384")
    page.tap("#parry")
    wait("hero.parryCD>0")
    assert check((root / "tests" / "combat.js").read_text())
    assert not errors, errors
    print("PASS: mobile controls, enemies, seals, weapon chest, parry, 12 combos, markets, bosses and routes")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"))
    try:
        exercise(browser.new_page(viewport={"width": 844, "height": 390}, has_touch=True, is_mobile=True))
    finally:
        browser.close()
