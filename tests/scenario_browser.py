"""Exercise branching routes in editor, preview and saved offline player."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

url=Path('dist/index.html').resolve().as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in (360,1280):
        p=browser.new_page(offline=True,viewport=dict(width=width,height=880),has_touch=width==360)
        p.set_default_timeout(4000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url+'#editor')
        def click(name):
            p.get_by_role('button',name=name,exact=True).first.click()
        def pick(route):
            b=p.locator('[data-route="'+route+'"]')
            if width==360:b.tap()
            else:b.press('Enter')
            expect(p.locator('.scene-prompt')).to_be_focused()
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.get_by_label('Course title',exact=True).fill('Support')
        click('Write first lesson →')
        p.get_by_label('Lesson title',exact=True).fill('Files')
        p.get_by_label('Reading',exact=True).fill('Read the situation.')
        click('Browse types')
        p.locator('[data-hit="scenario.path"]').click()
        click('+ Add ending')
        ending=p.locator('.scenario-edit').last
        ending.locator('textarea').fill('A second valid route <img src=x>')
        ending.locator('select').select_option('pass')
        click('Try exercise')
        expect(p.locator('#builder-error')).to_contain_text('Connect ending-1')
        click('+ Add choice')
        edge=p.locator('.scenario-edit').first.locator('.scene-edge').last
        edge.locator('input').fill('Check recent files')
        edge.locator('select').select_option('ending-1')
        edge.locator('textarea').fill('The reader sees their file.')
        edge.locator('select').select_option('')
        expect(p.locator('.task-state')).to_contain_text('Choose a destination')
        edge.locator('select').select_option('ending-1')
        expect(p.locator('.task-state')).to_have_text('Ready to try')
        click('Try exercise')
        click('Check answer')
        expect(p.locator('.feedback')).to_contain_text('Finish the scenario')
        pick('look')
        pick('guess')
        click('Check answer')
        expect(p.locator('.feedback')).to_contain_text('Try again')
        click('Restart scenario')
        expect(p.locator('.feedback')).to_be_empty()
        pick('option-1')
        expect(p.locator('.scene-prompt')).to_contain_text('<img src=x>')
        assert not p.locator('.scene-prompt img').count()
        click('Check answer')
        expect(p.locator('.feedback')).to_contain_text('Correct!')
        click('Back to editor')
        assert p.evaluate("localStorage.getItem('ck.progress.1')")==None
        click('Review & save')
        click('Save to library')
        p.get_by_text('Start course').click()
        pick('look')
        click('Check answer')
        assert p.evaluate("localStorage.getItem('ck.progress.1')")==None
        p.reload()
        pick('redo')
        click('Check answer')
        expect(p.locator('#points')).to_contain_text('0 XP')
        click('Restart scenario')
        pick('look')
        pick('show')
        click('Check answer')
        expect(p.locator('#points')).to_contain_text('10 XP')
        expect(p.get_by_role('button',name='Restart scenario')).to_be_disabled()
        saved=json.loads(p.evaluate("localStorage.getItem('ck.progress.1')"))
        assert list(list(saved.values())[0].values())[0]['tries']==2
        assert not errors,errors
        print('Branching scenarios passed',width)
        p.close()
    browser.close()
