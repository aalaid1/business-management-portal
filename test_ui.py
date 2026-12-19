from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

server = ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler)
Thread(target=server.serve_forever, daemon=True).start()

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(executable_path=__import__("os").getenv("CHROMIUM", "/usr/bin/chromium"))
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    for width in [360, 1280]:
        page.set_viewport_size({"width": width, "height": 800})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    query = page.locator
    assert "$631.50" in query("#metrics").inner_text()
    assert query("#metrics article").first.evaluate("el => getComputedStyle(el).backgroundColor") == "rgb(18, 61, 56)"
    query("[name=item]").fill("Tray")
    query("[name=units]").fill("-1")
    query("[name=price]").fill("2")
    query("#stock button").click()
    assert query("#items article").count() == 3
    query("[name=units]").fill("5")
    query("#stock button").click()
    query("[name=company]").fill("Elm")
    query("#client button").click()
    page.reload()
    assert "$641.50" in query("#metrics").inner_text()
    assert "Elm" in query("#clients").inner_text()
    query("#clients button").last.click()
    assert query("#clients article").count() == 1
    query("#level").select_option("Low stock")
    assert query("#chart progress").count() == 2
    with page.expect_download() as event:
        query("#backup").click()
    page.on("dialog", lambda dialog: dialog.accept())
    query("#restore").set_input_files(event.value.path())
    page.wait_for_function("document.querySelector('#restore').value === ''")
    before = page.evaluate("JSON.stringify(localStorage)")
    query("#restore").set_input_files(dict(name="invalid.json", mimeType="application/json",
        buffer=b'{"items":[["Tray",2,500,"unexpected"]],"clients":[]}'))
    page.wait_for_function("document.querySelector('#status').textContent.includes('Invalid backup')")
    assert page.evaluate("JSON.stringify(localStorage)") == before
    assert not errors, errors
    browser.close()
    print("Browser scenario passed")
