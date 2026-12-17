#!/usr/bin/env python3
"""Read-only real Chromium checks; no lead submission or customer data."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PAGES = ["/tucson-az-appliance-pickup/","/oro-valley-az-appliance-pickup/","/marana-az-appliance-pickup/","/sahuarita-az-appliance-pickup/","/green-valley-az-appliance-pickup/","/vail-az-appliance-pickup/","/catalina-az-appliance-pickup/","/south-tucson-az-appliance-pickup/","/flowing-wells-az-appliance-pickup/","/casas-adobes-az-appliance-pickup/","/tanque-verde-az-appliance-pickup/","/nogales-az-appliance-pickup/","/rio-rico-az-appliance-pickup/","/tucson-az-washer-dryer-pickup/","/tucson-az-refrigerator-pickup/","/tucson-az-stove-oven-pickup/","/tucson-az-freezer-pickup/","/pima-county-az-appliance-pickup/","/pima-county-az-washer-dryer-pickup/","/maricopa-county-az-appliance-pickup/","/maricopa-county-az-washer-dryer-pickup/","/pinal-county-az-appliance-pickup/","/pinal-county-az-washer-dryer-pickup/","/phoenix-refrigerator-pickup/","/phoenix-stove-oven-pickup/","/phoenix-freezer-pickup/","/mesa-appliance-pickup/","/chandler-washer-dryer-pickup/","/casa-grande-az-appliance-pickup/","/glendale-az-appliance-pickup/","/phoenix-appliance-pickup/","/phoenix-washer-dryer-pickup/"]
QUESTION = "If free pickup is unavailable, would you consider paying a pickup fee? (Optional)"
ENDPOINT = "https://formspree.io/f/mvzeapzd"

def assert_single_problem_question(form):
    form.locator("xpath=self::*[@data-appliance-intake-simplified='1']").wait_for(state="attached", timeout=15000)
    problem = form.locator("[name='condition_details']")
    assert problem.count() == 1, "duplicate or missing problem description"
    assert problem.evaluate("el => el.labels[0].textContent.trim()") == "Please explain if there's any problem with the appliance."
    condition = form.locator("select[name='condition']")
    current = condition.input_value()
    options = condition.locator("option").evaluate_all("opts => opts.map(o => o.value)")
    fully = next((v for v in options if v.lower() == "fully working"), None)
    if fully:
        condition.select_option(fully)
        assert problem.get_attribute("required") is None
    fault = next((v for v in options if "issues" in v.lower() or "repair" in v.lower()), None)
    if fault:
        condition.select_option(fault)
        assert problem.get_attribute("required") is not None
    condition.select_option(current)
    assert form.locator("input[name=brand_model],select[name=brand_model],input[name=brand],input[name=model],input[name=quantity],select[name=quantity],input[name=appliance_quantity]").count() == 0
    for extra in form.locator("textarea[name='message'],textarea[name='appliance_details']").all():
        prompt = extra.evaluate("el => el.labels[0].textContent + ' ' + el.placeholder")
        assert not any(term in prompt.lower() for term in ("condition", "damage", "problem", "repair", "whether it works", "what works", "quantity", "brand", "model", "appliance details")), prompt

def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}"
    failures = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            context = browser.new_context(viewport={"width":390,"height":844})
            # Reject every external request and all POSTs. Verify selections only.
            context.route("**/*", lambda route: route.continue_() if route.request.method == "GET" and route.request.url.startswith(base + "/") else route.abort())
            for path in PAGES:
                page = context.new_page()
                try:
                    response = page.goto(base + path, wait_until="domcontentloaded", timeout=30000)
                    assert response and response.status == 200, "page unavailable"
                    form = page.locator("form[action='" + ENDPOINT + "']")
                    assert form.count() == 1, "approved form missing or duplicate"
                    assert_single_problem_question(form)
                    if path.startswith("/tucson-az-"):
                        assert form.locator("textarea[name=message],textarea[name=appliance_details]").count() == 0
                    paid = form.locator("select[name='paid_option'],select[name='paid_removal_preference']")
                    page.wait_for_function("""q => Array.from(document.querySelectorAll('form select[name="paid_option"],form select[name="paid_removal_preference"]')).some(s => s.closest('label') && s.closest('label').textContent.startsWith(q))""", arg=QUESTION, timeout=15000)
                    assert paid.count() == 1, "duplicate fee question"
                    if path in ("/phoenix-appliance-pickup/", "/phoenix-washer-dryer-pickup/"):
                        assert form.locator("[name=access]").count() == 0, "redundant Phoenix access input remains"
                        assert form.locator("[name=floor][required]").count() == 1
                        assert form.locator("[name=stairs][required]").count() == 1
                        if path == "/phoenix-appliance-pickup/":
                            assert form.locator("[name=message]").count() == 0, "redundant appliance details remain"
                        else:
                            assert form.locator("[name=message][required]").count() == 0, "access-only notes must be optional"
                            assert form.locator("[name=message]").evaluate("el => el.labels[0].textContent.trim()") == "Pickup access notes (optional)"
                    assert paid.get_attribute("required") is None, "fee opt-in must be optional"
                    assert paid.locator("option").all_text_contents() == ["Select (optional)","Yes","No"], "unexpected fee choices"
                    assert paid.input_value() == "", "fee consent must not default to Yes"
                    yes = paid.locator("option").nth(1).get_attribute("value")
                    assert yes in ("quote_ok","quote_only"), "quote submission value changed"
                    paid.select_option(yes)
                    assert paid.input_value() == yes
                    paid.select_option("free_only")
                    assert paid.input_value() == "free_only"
                    paid.select_option("")
                    if form.locator("[name='floor'][required]").count() and form.locator("[name='stairs'][required]").count():
                        assert form.locator("label").filter(has_text="Loading access, stairs, parking and carry distance").count() == 0, "redundant access label remains"
                    print("PASS", path, flush=True)
                except Exception as exc:
                    failures.append(f"{path}: {exc}")
                    print("FAIL", failures[-1], flush=True)
                finally:
                    page.close()
            for path in ["/", "/rancho-cucamonga-appliance-pickup/", "/eugene-appliance-pickup/", "/orange-county-appliance-pickup/"]:
                page = context.new_page()
                try:
                    response = page.goto(base + path, wait_until="domcontentloaded", timeout=30000)
                    assert response and response.status == 200
                    form = page.locator("form[action='" + ENDPOINT + "']").filter(has=page.locator("select[name='condition']"))
                    assert form.count() == 1
                    assert_single_problem_question(form)
                    print("PASS shared form", path, flush=True)
                except Exception as exc:
                    failures.append(f"{path}: {exc}")
                finally:
                    page.close()
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
    if failures:
        raise SystemExit("\n".join(failures))
    print(f"PASS: {len(PAGES)} Arizona form pages, actual browser, no submission")

if __name__ == "__main__":
    main()
