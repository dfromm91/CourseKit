from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM'))
 page=b.new_page(offline=True,viewport={'width':360,'height':740},is_mobile=True,has_touch=True)
 page.set_default_timeout(2500)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 url=Path('dist/index.html').resolve().as_uri()
 def go(s):
  page.goto(url+'#'+s);page.wait_for_timeout(200)
  assert page.evaluate('innerWidth===360 && document.documentElement.scrollWidth===360'),s
 def el(s):return page.locator('#'+s)
 go('create')
 el('source-split').evaluate('el=>el.closest("details").open=true')
 el('source-text').fill('x'*700)
 el('source-size').fill('500')
 el('source-split').click()
 el('source-index').select_option('1')
 assert el('source-prompt').input_value().startswith('Part 2 of 2')
 el('studio-sample').click();el('form-toggle').click()
 el('form-fields').locator('input').first.fill('The new title')
 el('form-fields').locator('summary').first.click()
 el('form-fields').locator('input[type=number]').fill('7')
 el('raw-toggle').click()
 assert json.loads(el('studio-raw').input_value())['units'][0]['lessons'][0]['tasks'][0]['answer']==7
 el('studio-check').click();el('studio-add').click()
 page.wait_for_timeout(150)
 go('edit/try-coursekit')
 el('edit-visual').click()
 el('form-fields').locator('summary').first.click()
 el('form-fields').locator('input[type=number]').fill('8')
 el('studio-check').click()
 assert 'Answer key' in el('studio-results').inner_text()
 assert 'Save separate copy' in el('studio-results').inner_text()
 el('studio-add').click()
 for route in ['library','course/linear-algebra','guide/academy/matrix-lab','guide/academy/row-lab','guide/discrete/graph','preview/academy/matrix-lab','preview/academy/place','create']:
  go(route)
 assert not errors,errors
