"""Run with Playwright after npm run build. CHROMIUM optionally specifies the browser path."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, json

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    for width in [1280,360]:
        page=browser.new_page(offline=True,viewport={'width':width,'height':860},has_touch=width==360,is_mobile=width==360)
        page.set_default_timeout(3500)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(Path('dist/index.html').resolve().as_uri()+'#library')
        def click(t):
            page.get_by_role('button',name=t,exact=True).first.click()
        def fill(label,t):
            page.get_by_label(label,exact=True).first.fill(t)
        def fits():
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.get_by_role('link',name='Create',exact=True).click()
        page.wait_for_selector('.builder')
        fits()
        click('Review & save')
        assert 'course title' in page.locator('#builder-error').inner_text()
        fill('Course title','Ear training')
        click('Write first lesson →')
        fill('Lesson title','Perfect fifths')
        fill('Reading','Count seven semitones.')
        fill('Question','How many semitones?')
        fill('Option 1','Seven')
        fill('Option 2','Nine')
        page.get_by_label('Mark option 1 correct').check()
        fill('Explanation','Count seven half steps.')
        fits()
        click('Preview lesson →')
        page.get_by_text('Seven',exact=True).last.click()
        click('Check answer')
        assert 'Correct!' in page.locator('.feedback').inner_text()
        assert page.evaluate("localStorage.getItem('ck.progress.1')")==None
        click('Back to editor')
        if width==360:
            page.locator('.show-outline').click()
        click('+ Add unit')
        fill('Lesson title','The octave')
        fill('Reading','Count twelve steps.')
        page.locator('.practice-card select').first.select_option('number')
        fill('Question','How many?')
        fill('Correct answer','12')
        fill('Explanation','Two sets of six.')
        page.get_by_label('Interactive lab').select_option('math.plane')
        page.reload()
        assert page.get_by_label('Lesson title',exact=True).input_value()=='The octave'
        click('Preview lesson →')
        page.wait_for_selector('.widget-stage svg')
        click('Back to editor')
        click('Review & save')
        with page.expect_download() as result:
            click('Download JSON')
        draft=json.loads(Path(result.value.path()).read_text())
        assert len(draft['units'])==2
        assert draft['units'][1]['lessons'][0]['tasks'][0]['answer']==12
        click('Save to library')
        page.wait_for_selector('.course-summary')
        page.get_by_role('link',name='Edit course',exact=True).click()
        assert page.get_by_label('Course title').input_value()=='Ear training'
        click('Edit first lesson →')
        page.get_by_label('Mark option 2 correct').check()
        click('Review & save')
        click('Save separate copy')
        page.wait_for_selector('.course-summary')
        saved=page.evaluate("JSON.parse(localStorage.getItem('ck.courses.1'))")
        assert [c['lessons'][0]['tasks'][0]['answer'] for c in saved]==[0,1]
        assert not errors,errors
        page.close()
        print('Visual authoring passed at',width)
