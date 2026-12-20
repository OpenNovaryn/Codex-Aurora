"""Chromium smoke, motion, import/export, visual evidence, and low-overhead render sample."""
import argparse
import json
import os
import pathlib
import plistlib
import tempfile
import time
from playwright.sync_api import sync_playwright

parse=argparse.ArgumentParser()
parse.add_argument("--url",default="http://127.0.0.1:4173")
parse.add_argument("--assets",type=pathlib.Path)
parse.add_argument("--frames",type=pathlib.Path)
args=parse.parse_args()
base=args.url.rstrip("/")
with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=os.getenv("AURORA_CHROMIUM") or None,headless=True) as browser:
        desktop=browser.new_context(viewport={"width":1440,"height":960},accept_downloads=True)
        page=desktop.new_page()
        errors=[]
        requests=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.on("request",lambda r: requests.append(r.url))
        page.goto(base,wait_until="networkidle")
        page.locator("#theme-count").wait_for()
        page.wait_for_function("document.querySelectorAll('[data-scene]').length===50")
        assert page.title().startswith("Codex Aurora")
        canvas=page.locator("#main-canvas")
        get_frame=lambda: canvas.evaluate("(c)=>c.toDataURL()")
        frame=get_frame()
        page.wait_for_timeout(180)
        assert get_frame()!=frame,"canvas did not animate"
        page.locator("#pause").click()
        frame=get_frame()
        page.wait_for_timeout(180)
        assert get_frame()==frame,"pause did not stop redraw"
        page.locator("#pause").click()
        page.evaluate("""() => {
          Object.defineProperty(document, 'hidden', {value:true,configurable:true});
          document.dispatchEvent(new Event('visibilitychange'));
        }""")
        hidden_frame=get_frame()
        page.wait_for_timeout(180)
        assert get_frame()==hidden_frame,"hidden page still draws"
        page.evaluate("""() => {
          delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
        }""")
        assert page.locator('#gallery canvas').count() < 50
        page.select_option('#category','Ocean')
        assert page.locator('[data-scene]').count()==10
        page.select_option('#theme-sort','az')
        titles=page.locator('[data-scene] strong').all_inner_texts()
        assert titles==sorted(titles,key=str.casefold)
        page.locator('#clear-filters').click()
        page.select_option('#renderer','ASCII')
        assert 0 < page.locator('[data-scene]').count() < 50
        page.locator('#clear-filters').click()
        page.locator('#studio summary').click()
        page.select_option('#effect-preset','soft')
        assert canvas.evaluate("c=>c.style.filter")=='blur(4px) saturate(0.75)'
        assert page.locator('#scene-name').evaluate("x=>x.style.filter")==''
        page.select_option('#effect-preset','mono')
        assert 'saturate(0)' in canvas.evaluate("c=>c.style.filter")
        page.select_option('#effect-preset','original')
        assert canvas.evaluate("c=>c.style.filter")==''
        page.locator('#studio summary').click()
        ids=page.locator("[data-scene]").evaluate_all("nodes=>nodes.map(n=>n.dataset.scene)")
        for identifier in ids:
            page.locator(f'[data-scene="{identifier}"]').click()
            page.wait_for_timeout(80)
            assert canvas.evaluate("(c)=>c.width>0 && c.height>0")
        page.locator("#search").fill("Sakura")
        assert page.locator("[data-scene]").count()==1
        page.locator("[data-scene]").click()
        page.get_by_role("button",name="Favorite Sakura Garden").click()
        page.locator("#apply").click()
        page.reload(wait_until="networkidle")
        assert page.locator("#scene-name").inner_text()=="Sakura Garden"
        page.locator("[data-view=favorites]").click()
        assert page.locator("[data-scene]").count()==1
        page.locator("[data-view=recent]").click()
        assert page.locator("[data-scene]").count()==1
        page.locator("[data-view=all]").click()
        page.locator("#disable").click()
        assert page.locator("#scene-name").inner_text()=="Background disabled"
        page.reload(wait_until="networkidle")
        assert page.locator("#scene-name").inner_text()=="Background disabled"
        page.locator("#restore").click()
        assert page.locator("#scene-name").inner_text()=="Aurora Borealis"
        with tempfile.TemporaryDirectory() as temp:
            path=pathlib.Path(temp)
            with page.expect_download() as event:
                page.locator("#export").click()
            event.value.save_as(path/"export.json")
            data=json.loads((path/"export.json").read_text())
            assert data["version"]==1 and data["scene"]=="aurora-borealis"
            data.update(name="QA Custom Theme")
            data["settings"]["fps"]=0
            (path/"import.json").write_text(json.dumps(data))
            page.locator("#file").set_input_files(path/"import.json")
            page.wait_for_function("document.querySelector('#scene-name').textContent==='QA Custom Theme'")
            assert page.locator("#motion-label").inner_text()=="Static"
            data["script"]="https://unexpected.invalid"
            (path/"bad.json").write_text(json.dumps(data))
            page.locator("#file").set_input_files(path/"bad.json")
            page.wait_for_timeout(180)
            assert page.locator("#scene-name").inner_text()=="QA Custom Theme"
            assert "unexpected.invalid" not in page.locator("#feedback").inner_text()
            with page.expect_download() as event:
                page.locator("#export-cli").click()
            event.value.save_as(path/"export.tmTheme")
            assert plistlib.loads((path/"export.tmTheme").read_bytes())["name"]=="QA Custom Theme"
        page.locator("#restore").click()
        if args.assets:
            args.assets.mkdir(parents=True,exist_ok=True)
            page.evaluate("window.scrollTo(0, 0)")
            page.screenshot(path=args.assets/"preview.png",animations="disabled",full_page=False)
        if args.frames:
            args.frames.mkdir(parents=True,exist_ok=True)
            for n in range(14):
                page.locator("#stage").screenshot(path=args.frames/f"{n:02d}.png")
                page.wait_for_timeout(90)
        benchmark=page.evaluate("""async () => {
          const {scenes,drawScene}=await import('./engine.mjs');
          const c=document.createElement('canvas'); c.width=960; c.height=540;
          const ctx=c.getContext('2d'), values={};
          for (const scene of scenes) {
            for(let i=0;i<8;i++) drawScene(ctx,scene.id,960,540,i/30);
            const start=performance.now();
            for(let i=0;i<60;i++) drawScene(ctx,scene.id,960,540,i/30);
            ctx.getImageData(0,0,1,1);
            values[scene.id]=+((performance.now()-start)/60).toFixed(3);
          }
          return values;
        }""")
        assert all(url.startswith(base+"/") or url==base for url in requests),requests
        assert not errors,errors
        desktop.close()
        mobile=browser.new_context(viewport={"width":390,"height":844},reduced_motion="reduce",
            has_touch=True,device_scale_factor=2,is_mobile=True)
        page=mobile.new_page()
        page.goto(base,wait_until="networkidle")
        page.wait_for_function("document.querySelectorAll('[data-scene]').length===50")
        assert page.locator("#motion-label").inner_text()=="Reduced motion"
        assert page.locator("#pause").is_disabled()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        assert page.locator("#main-canvas").evaluate("c=>c.width<800")
        page.keyboard.press("Tab")
        assert page.evaluate("document.activeElement.tagName !== 'BODY'")
        if args.assets:
            page.screenshot(path=args.assets/"mobile.png",animations="disabled")
        mobile.close()
        print(json.dumps({"chromium":browser.version,"themes":len(ids),"ms_per_frame":benchmark},indent=2))
