"""Offline usability regression journeys. Requires Playwright and Chromium."""
import os, json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

url=Path('dist/index.html').resolve().as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    errors=[]
    def tab(width):
        page=browser.new_page(offline=True,viewport={'width':width,'height':820},is_mobile=width<600,has_touch=width<600)
        page.set_default_timeout(3500)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('dialog',lambda d:d.accept())
        return page
    def fits():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    def click(label):
        page.get_by_role('button',name=label,exact=True).first.click()
    def fill(label,value):
        page.get_by_label(label,exact=True).first.fill(value)
    for width in [360,1366]:
        page=tab(width)
        page.goto(url+'#editor')
        fill('Course title','A map')
        click('Write first lesson →')
        fill('Lesson title','Matrices')
        fill('Reading','Scale the input.')
        click('Browse types')
        fill('Search exercises','matrix product')
        page.locator('.picker-list button').first.click()
        page.get_by_role('combobox',name='Rows',exact=True).first.select_option('3')
        page.get_by_role('combobox',name='Columns',exact=True).first.select_option('4')
        assert page.locator('.entry-grid').first.locator('input').count()==12
        assert page.locator('.entry-grid').last.locator('input').count()==4
        fits()
        click('Duplicate')
        click('Remove')
        assert page.locator('.practice-card').count()==1
        click('Undo')
        assert page.locator('.practice-card').count()==2
        click('Redo')
        assert page.locator('.practice-card').count()==1
        click('Duplicate lesson')
        expect(page.get_by_label('Lesson title',exact=True)).to_have_value('Matrices · Copy')
        page.locator('.requirements summary').click()
        page.locator('.requirements input').first.check()
        click('+ Add exercise')
        click('Review & save')
        expect(page.locator('#exercise-1 [data-property=q]')).to_be_focused()
        fits()
        page.goto(url+'#library')
        # Previously played exercises. The second question should outrank the first.
        def saved(first,due):
            return dict(first=first,passed=True,due=due,tries=2,stage=0)
        progress={'academy':{'goal/try':saved(True,9999999999999),'identity/try':saved(True,1),'identity/apply':saved(False,2)}}
        page.evaluate("s=>localStorage.setItem('ck.progress.1',JSON.stringify(s))",progress)
        page.reload()
        page.get_by_role('link',name='Start review',exact=False).click()
        expect(page).to_have_url(url+'#review/academy/identity/apply')
        page.locator('#scratch-box summary').click()
        fill('Working space','temporary ∑π')
        page.locator('#notes-box summary').click()
        fill('Private notes','**remember** <b>IDs</b>')
        click('Preview notes')
        expect(page.locator('#note-render strong')).to_have_text('remember')
        assert page.locator('#note-render b').count()==0
        fits()
        page.reload()
        expect(page.locator('#scratch')).to_have_value('temporary ∑π')
        page.locator('#controls input').first.check()
        click('Check answer')
        expect(page.locator('.feedback')).to_contain_text('Correct!')
        page.get_by_role('link',name='Next review',exact=False).click()
        expect(page).to_have_url(url+'#review/academy/identity/try')
        click('Library settings')
        with page.expect_download() as event:
            click('Save progress file')
        data=Path(event.value.path()).read_bytes()
        assert json.loads(data)['notes']['academy/identity']=='**remember** <b>IDs</b>'
        assert 'temporary' not in data.decode()
        click('Close')
        page.goto(url+'#course/academy')
        with page.expect_download() as course:
            page.locator('#save').click()
        raw=Path(course.value.path()).read_text()
        assert '**remember**' not in raw and 'temporary ∑π' not in raw
        page.close()
        page=tab(width)
        page.goto(url+'#library')
        click('Library settings')
        with page.expect_file_chooser() as picker:
            click('Restore progress')
        picker.value.set_files({'name':'progress.json','mimeType':'application/json','buffer':data})
        expect(page.locator('#library-settings')).not_to_be_visible()
        page.goto(url+'#guide/academy/identity')
        page.locator('#notes-box summary').click()
        expect(page.locator('#lesson-notes')).to_have_value('**remember** <b>IDs</b>')
        assert page.locator('#scratch').input_value()==''
        fits()
        page.close()
        print('Review journeys passed at',width)
    assert not errors,errors
