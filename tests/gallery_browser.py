"""Exercise gallery at phone width. Run after npm run build."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 page=b.new_page(offline=True,viewport={'width':360,'height':760},is_mobile=True)
 page.set_default_timeout(2000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('dialog',lambda d:d.accept())
 page.goto(Path('dist/index.html').resolve().as_uri()+'#editor')
 page.get_by_text('Write first lesson',exact=False).first.click()
 page.get_by_label('Lesson title',exact=True).fill('Example')
 page.get_by_label('Reading',exact=True).fill('Try this')
 select=page.locator('.practice-card select').first
 assert select.locator("option").count()<=13
 page.get_by_role("button",name="Browse types").first.click()
 ids=page.locator("[data-hit]").evaluate_all("els=>els.map(el=>el.dataset.hit)")
 page.get_by_role("button",name="Cancel",exact=True).click()
 assert len(ids)>=31 and len(set(ids))==len(ids)
 for v in ids[7:]:
  page.get_by_role("button",name="Browse types").first.click()
  page.locator(f'[data-hit="{v}"]').click()
  page.get_by_role('button',name='Try exercise',exact=True).click()
  assert page.locator('#builder-popup').is_visible(),(v,page.locator('#builder-error').inner_text())
  overflow=page.evaluate("""()=>[...document.querySelectorAll('#builder-popup,.practice-card,.practice-card fieldset')].filter(e=>e.scrollWidth>e.clientWidth+3).map(e=>[e.tagName,e.clientWidth,e.scrollWidth]).slice(0,4)""")
  assert not overflow,(v,overflow)
  page.get_by_text('Back to editor',exact=True).click()
 assert not errors,errors
 print('Advanced exercise previews passed at 360 px')
