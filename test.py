from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import shutil

base='http://localhost:4321'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page()
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    for width in [1440,768,390,320]:
        page.set_viewport_size(dict(width=width,height=1000))
        for f in Path('dist').rglob('*.html'):
            page.goto(base+'/'+str(f.relative_to('dist')))
            page.evaluate('document.fonts.ready')
            assert page.locator('h1').count()==1
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (f,width)
            for href in page.locator('a[href],img,script,link').evaluate_all('els=>els.map(e=>e.src||e.href)'):
                if href.startswith(base):
                    assert Path('dist'+urlparse(href).path).exists(),href
            if f==Path('dist/index.html'):
                page.screenshot(path=f'/tmp/view{width}.png')
        if width<820:
            page.focus('#menu')
            page.keyboard.press('Enter')
            assert page.locator('nav a:first-child').evaluate('e=>e===document.activeElement')
            page.keyboard.press('Escape')
            assert not page.locator('nav').is_visible()
    page.click('#theme')
    page.reload()
    assert page.locator('html').get_attribute('data-theme')=='dark'
    page.click('#menu')
    page.click('nav a[href="/projects/"]')
    page.locator('.cards a').first.click()
    assert '/projects/' in page.url
    assert not errors, errors
    browser.close()
