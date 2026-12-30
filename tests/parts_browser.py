"""Author both activities visually, export, import, play and retry offline."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

url=Path('dist/index.html').resolve().as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in (360,1280):
        p=browser.new_page(offline=True,viewport=dict(width=width,height=820),has_touch=width==360)
        p.set_default_timeout(4200)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('dialog',lambda d:d.accept())
        p.goto(url+'#editor')
        def button(name):
            return p.get_by_role('button',name=name,exact=True).first
        def fill(label,s):
            p.get_by_label(label,exact=True).first.fill(s)
        def fits():
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        def tile(area,name):
            b=area.locator('.tile-bank button:enabled').get_by_text(name,exact=True).first
            if width==360:b.tap()
            else:b.press('Space')
        def choose(kind):
            p.locator('[data-category="Reading & writing"]').click()
            p.locator('[data-hit="'+kind+'"]').click()
        fill('Course title','An editor’s notebook')
        button('Write first lesson →').click()
        fill('Lesson title','Reading closely')
        fill('Reading','Compare observations with opinions.')
        button('Browse types').click()
        choose('text.select')
        p.locator('textarea[data-property="q"]').fill('Which claims cite direct measurements?')
        fill('Line 1','The book felt long.')
        fill('Line 2','It has 320 pages.')
        fill('Line 3','It was the best.')
        button('+ Add line').click()
        fill('Line 4','<img src=x> is a tag.')
        p.locator('.part-bank .part-row').nth(1).get_by_label('Move line up').click()
        assert p.locator('.part-key input').first.is_checked()
        assert p.locator('.part-key img').count()==0
        fits()
        button('Try exercise').click()
        controls=p.locator('#controls')
        button('Check answer').click()
        expect(p.locator('.feedback')).to_contain_text('Select the matching')
        controls.locator('input').nth(1).press('Space')
        button('Check answer').click()
        expect(p.locator('.feedback')).to_contain_text('Extra lines: 2. Missing lines: 1.')
        controls.locator('input').last.check()
        assert not controls.locator('input').nth(1).is_checked()
        controls.locator('input').first.press('Space')
        assert not controls.locator('input').last.is_checked()
        button('Check answer').click()
        expect(p.locator('.feedback')).to_contain_text('Correct!')
        button('Back to editor').click()
        button('Add from library').click()
        choose('sequence.build')
        card=p.locator('#exercise-1')
        card.locator('[data-property="q"]').fill('Build a sentence with an intensifier.')
        card.locator('[data-property="why"]').fill('Put very before good.')
        card.locator('[data-clear]').click()
        for i,v in enumerate(['good','very','Very','bad'],1):fill('Tile '+str(i),v)
        button('+ Add tile').click()
        fill('Tile 5','very')
        area=card.locator('[data-key="0"]')
        tile(area,'Very')
        tile(area,'good')
        card.get_by_role('button',name='+ Alternative answer',exact=True).click()
        other=card.locator('[data-key="1"]')
        for word in ['Very','very','good']:tile(other,word)
        p.reload()
        expect(other.locator('li')).to_have_count(3)
        fits()
        button('Review & save').click()
        with p.expect_download() as dl:
            button('Download JSON').click()
        draft=Path(dl.value.path())
        data=json.loads(draft.read_text())
        tasks=data['units'][0]['lessons'][0]['tasks']
        assert tasks[0]['lines'][0][0]==tasks[0]['answers'][0][0]
        assert len(tasks[1]['answers'])==2
        assert p.evaluate("localStorage.getItem('ck.progress.1')")==None
        button('Keep editing').click()
        p.goto(url+'#create')
        p.locator('#studio-file').set_input_files(dict(name='test.json',mimeType='application/json',buffer=draft.read_bytes()))
        p.locator('#studio-add').click()
        p.get_by_text('Start course').click()
        expect(controls).to_contain_text('<img src=x>')
        assert controls.locator('img').count()==0
        controls.locator('input').first.press('Space')
        button('Check answer').click()
        button('Continue →').click()
        tile(controls,'bad')
        button('Check answer').click()
        expect(p.locator('.feedback')).to_contain_text('position 1')
        button('Reset').click()
        expect(p.locator('.feedback')).to_be_empty()
        for word in ['good','bad','Very']:tile(controls,word)
        button('Remove tile 2').press('Enter')
        button('Move tile 2 up').press('Space')
        expect(button('Move tile 1 down')).to_be_focused()
        controls.locator('.tile-bank button').last.press('Space')
        button('Move tile 3 up').click()
        expect(controls.locator('li')).to_have_count(3)
        expect(controls.locator('.tile-preview')).to_have_text('Very very good')
        fits()
        button('Check answer').click()
        expect(p.locator('.feedback')).to_contain_text('Correct!')
        expect(p.locator('#points')).to_contain_text('20 XP')
        assert not errors,errors
        print('Offline selection and tile authoring passed',width)
        p.close()
    browser.close()
