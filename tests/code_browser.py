"""Author and play a coding exercise offline, including device-local draft recovery."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os
url=Path('dist/index.html').resolve().as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in (360,1280):
        p=browser.new_page(offline=True,viewport={'width':width,'height':820},has_touch=width==360)
        p.set_default_timeout(3500)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('dialog',lambda d:d.accept())
        p.goto(url+'#editor')
        def button(label):
            p.get_by_role('button',name=label,exact=True).first.click()
        def fits():
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        button('Write first lesson →')
        select=p.locator('.practice-card select').first
        select.select_option(':Programming')
        assert p.locator('[data-hit]').count()==5
        button('Cancel')
        expect(select).to_have_value('choice')
        select.select_option(':Programming')
        p.locator('[data-hit="code.python"]').click()
        button('+ Add test')
        p.get_by_label('Input 4',exact=True).fill('15')
        p.get_by_label('Expected 4',exact=True).fill('30')
        fits()
        button('Try exercise')
        box=p.locator('.code-console')
        code=p.get_by_label('Your Python code')
        code.fill('def double(x):\n    return x+x')
        button('Run tests')
        expect(box).to_contain_text('4 / 4 passed')
        button('Back to editor')
        p.goto(url+'#course/toolbox/python')
        expect(code).to_be_visible()
        assert 'blocks' in code.input_value()
        button('▶ Run')
        expect(box).to_contain_text('Returned 3')
        code.fill('def blocks(n):\n    while 1:\n        pass')
        button('Run tests')
        expect(box).to_contain_text('step limit')
        button('Reset')
        code.fill(code.input_value().replace('+= i','+= i + 1'))
        p.reload()
        expect(code).to_have_value(code.input_value())
        assert '+= i + 1' in code.input_value()
        button('Run tests')
        expect(box).to_contain_text('5 / 5 passed')
        expect(p.locator('#points')).to_contain_text('0 XP')
        fits()
        p.locator('.code-lab').screenshot(path=f'/tmp/lab{width}.png')
        button('Check answer')
        expect(p.locator('#points')).to_contain_text('10 XP')
        assert not errors, errors
        print('Offline coding lab passed',width)
        p.close()
    browser.close()
