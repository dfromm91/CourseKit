"""Optional integration test. Run from the project root after npm run build.
Requires Python Playwright and a local Chromium installation. Uses a fresh,
offline context and only the locally built fixture. No accounts or network.
"""
import json
import os
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

course = json.loads(Path("dist/academy.coursekit").read_text())
url = Path("dist/index.html").resolve().as_uri()
with sync_playwright() as pw, TemporaryDirectory() as tmp:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or (None if Path(pw.chromium.executable_path).exists() else shutil.which('chromium')))
    page = browser.new_page(offline=True, viewport={"width": 390, "height": 844})
    page.set_default_timeout(4500)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("dialog", lambda d: (errors.append(d.message), d.dismiss()))
    page.goto(url)
    def fits():
        assert page.locator("body").evaluate("el => el.scrollWidth <= window.innerWidth"), page.url
    fits()
    page.locator('a[href="#course/academy"]').click()
    fits()
    page.get_by_role('link',name='Read any lesson',exact=True).click()
    page.locator('#jump').select_option("publish")
    expect(page.locator("h1")).to_have_text(course["lessons"][-1]["title"])
    assert page.locator("#exercise").count() == 0
    expect(page.locator("#points")).to_contain_text("0 XP")
    fits()
    page.locator('a[href="#course/academy"]').click()
    page.get_by_text("Start course").click()
    completed = 0
    for i, lesson in enumerate(course['lessons']):
        if i == 4:
            page.reload()
        if i == 7:
            page.set_viewport_size({"width": 1240, "height": 960})
        if i == 19:
            page.set_viewport_size({"width": 360, "height": 800})
        expect(page.locator("h1")).to_have_text(lesson['title'])
        if lesson.get('widget'):
            lab=page.locator('.widget-stage')
            if lesson['widget']['type']=='math.plane':
                lab.locator('input').first.press('ArrowRight')
                expect(lab.locator('output')).to_contain_text('Image (5, 3.5)')
            else:
                lab.get_by_text("Next step",exact=False).click()
                expect(lab.locator('.row-stage')).to_contain_text('Step 2')
        for j, task in enumerate(lesson["tasks"]):
            controls = page.locator('#controls')
            check = page.get_by_role('button', name='Check answer')
            key = task.get('answer')
            kind = task['type']
            fits()
            if kind == "scale.place":
                controls.locator("input.answer").fill(str(task["target"]))
            elif kind == "scenario.path":
                for decision in ['check','count']:
                    controls.locator(f'[data-route="{decision}"]').click()
            elif kind == "text.select":
                if not task["answers"][0]:
                    controls.locator('input[value=""]').check()
                for line in task["answers"][0]:
                    controls.locator(f'input[value="{line}"]').check()
            elif kind == "sequence.build":
                for tile in task["answers"][-1]:
                    controls.locator(f'[data-tile="{tile}"]').click()
            elif kind == "arm.words":
                controls.locator("textarea").fill(key)
                controls.locator("[data-test]").click()
                expect(controls.locator(".code-console")).to_contain_text("5 / 5 passed")
            elif kind == "code.python":
                controls.locator("[data-test]").click()
                expect(controls.locator(".code-console")).to_contain_text("1 / 5 passed")
                controls.locator("textarea").fill(key)
                controls.locator("[data-test]").click()
                expect(controls.locator(".code-console")).to_contain_text("5 / 5 passed")
            elif kind == "choice":
                controls.locator('input').nth(key).check()
            elif kind in ("multi", "sets.intersection"):
                labels = task.get("options") or sorted(set(task["left"]+task["right"]))
                indices = key or [k for k,s in enumerate(labels) if s in task['left'] and s in task['right']]
                for k in indices:
                    controls.locator("input").nth(k).check()
            elif kind in ("order", "match"):
                for k, s in enumerate(key):
                    controls.locator("select").nth(k).select_option(label=s)
            elif kind in ("data.contract", "author.course"):
                editor = controls.locator('textarea')
                if kind == "author.course":
                    controls.get_by_text("Test draft").click()
                    expect(controls.locator("output")).to_contain_text("rejected")
                check.click()
                expect(page.locator(".feedback")).to_contain_text("Try again")
                assert not controls.locator('textarea').is_disabled()
                editor.fill(key)
                if kind == "author.course":
                    controls.get_by_text("Test draft").click()
                    expect(controls.locator("output")).to_contain_text("Compiled")
                    expect(controls.locator('pre')).to_contain_text('"lock"')
            else:
                value = {"math.scale":"6","math.fraction":"9/12"}.get(kind,key)
                if isinstance(value,list):
                    value=value[0]
                controls.locator("input").fill(str(value))
            check.click()
            expect(page.locator(".feedback")).to_contain_text("Correct!")
            completed += 1
            expect(page.locator("#points")).to_contain_text(str(completed*10)+" XP")
            fits()
            if j+1 < len(lesson["tasks"]):
                page.get_by_role('button',name='Continue →',exact=True).click()
            elif i+1 < len(course['lessons']):
                page.get_by_role('link',name='Next lesson').click()
    expect(page.locator(".feedback")).to_contain_text("Course complete")
    with page.expect_download() as download:
        page.get_by_role('button',name='Download my-trays.coursekit').click()
    path = Path(tmp)/download.value.suggested_filename
    download.value.save_as(path)
    assert json.loads(path.read_text())["lock"] == {"choice":1}
    page.locator('nav a[href="#library"]').click()
    with page.expect_file_chooser() as chooser:
        page.locator('#open').click()
    chooser.value.set_files(str(path))
    page.get_by_text("Start course").click()
    expect(page.locator('h1')).to_have_text('Packing tiles')
    for pos, message in [(0,"Try again"),(1,"Correct!")]:
        page.locator('#controls input').nth(pos).check()
        page.get_by_role('button',name="Check answer").click()
        expect(page.locator('.feedback')).to_contain_text(message)
    assert not errors, errors
    print(f"Offline Chromium passed {completed} activities, reading mode, resume, export, reimport and replay.")
    browser.close()
