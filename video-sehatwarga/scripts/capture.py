"""Capture the current app in a disposable SQLite preview. No production config."""
from datetime import date, timedelta
import re
import json
from pathlib import Path
import sys
from threading import Thread

from playwright.sync_api import sync_playwright, expect
from werkzeug.serving import WSGIRequestHandler, make_server

ROOT = Path(__file__).resolve().parents[2]
PROJECT = ROOT / "video-sehatwarga"
sys.path.insert(0, str(ROOT))
from scripts.preview import preview_app
from app.extensions import db
from app.models import ClinicSession, Contribution, HealthFacility, User

BASE = "http://127.0.0.1:5071"
WIDTH, HEIGHT = 1366, 700
ASSETS = PROJECT / "public/ui"
SHOTS = {}


class QuietHandler(WSGIRequestHandler):
    def log_request(self, *args, **kwargs):
        pass


def go(page, path):
    response = page.goto(BASE + path, wait_until="load")
    assert response.ok, f"{path}: {response.status}"
    page.evaluate("document.fonts.ready")


def shot(page, name, focus=None, *, scroll=None):
    if scroll is not None:
        page.evaluate("(top) => window.scrollTo({top, behavior:'instant'})", scroll)
    page.wait_for_timeout(150)
    info = {"path": page.url.split(BASE)[-1]}
    if focus is not None:
        target = page.locator(focus).first
        if target.is_visible():
            box = target.bounding_box()
            if box and 0 < box["y"] + box["height"] / 2 < HEIGHT:
                info["target"] = [
                    round(box["x"] / WIDTH, 4), round(box["y"] / HEIGHT, 4),
                    round(box["width"] / WIDTH, 4), round(box["height"] / HEIGHT, 4),
                ]
    page.screenshot(path=ASSETS / f"{name}.jpg", type="jpeg", quality=94, animations="disabled")
    SHOTS[name] = info
    print(name, info, flush=True)


def submit(page, form):
    form.locator('button[type="submit"], input[type="submit"]').first.click()
    page.wait_for_load_state("load")
    page.evaluate("document.fonts.ready")


def login(page, account, password):
    go(page, "/login")
    page.locator("#email").fill(account)
    page.locator("#password").fill(password)
    submit(page, page.locator("form").filter(has=page.locator("#password")))
    go(page, "/admin/dashboard" if account.startswith("admin.") else "/citizen/dashboard")


def prepare(app):
    with app.app_context():
        citizen = User.query.filter_by(email="warga.demo@sehatwarga.test").one()
        citizen.name = "Budi Pratama"
        citizen.popup_enabled = False
        User.query.filter_by(email="admin.demo@sehatwarga.test").one().popup_enabled = False
        citizen.participant.full_name = "Budi Pratama"
        facility = HealthFacility.query.filter_by(facility_code="DEMO-POLI").one()
        facility.name = "Klinik SehatWarga (Simulasi)"
        facility.facility_type = "CLINIC"
        facility.address = "Jalan Contoh 12, Lamongan"
        for session in ClinicSession.query.filter_by(facility_id=facility.id):
            session.service_type = "GENERAL"
            session.clinic = "Poli Umum (simulasi)"
        participant_id = citizen.participant.id
        contribution = Contribution.query.filter_by(participant_id=participant_id, status="UNPAID").first()
        db.session.commit()
        return facility.id, contribution.id


def capture(browser, facility, contribution):
    context = browser.new_context(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1.5, reduced_motion="reduce")
    context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(BASE) else route.abort())
    public = context.new_page()
    go(public, "/")
    public.wait_for_timeout(1050)
    shot(public, "home", "main a[href='/facilities']")
    go(public, "/register")
    shot(public, "register", "#name")
    go(public, "/login")
    shot(public, "login", "#email")
    go(public, f"/facilities/{facility}")
    shot(public, "facility", "text=Jalan Contoh 12, Lamongan")
    login(public, "warga.demo@sehatwarga.test", "WargaDemo123!")
    citizen = public
    shot(citizen, "dashboard", "h1")
    for path, name, target in (
        ("/citizen/profile", "profile", "h1"),
        ("/citizen/card", "card", "h1"),
        ("/citizen/family", "family", "a[href$='/family/add']"),
    ):
        go(citizen, path)
        shot(citizen, name, target)

    go(citizen, f"/citizen/services/request?facility_id={facility}")
    shot(citizen, "request-who", "#beneficiary_type")
    day = date.today() + timedelta(days=3)
    while day.weekday() >= 5:
        day += timedelta(days=1)
    citizen.locator("#service_type").select_option("GENERAL")
    citizen.locator("#scheduled_date").fill(day.isoformat())
    citizen.locator("#clinic-session").select_option(index=1)
    citizen.locator("#complaint_summary").fill("Rencana pemeriksaan umum (demonstrasi akademik).")
    shot(citizen, "request-when", "#scheduled_date", scroll=365)
    shot(citizen, "request-send", "#submit", scroll=710)
    submit(citizen, citizen.locator("#serviceRequestForm"))
    expect(citizen).to_have_url(re.compile(r"/citizen/services/\d+$"))
    service_id = citizen.url.rsplit("/", 1)[1]
    shot(citizen, "submitted", "h1")

    admin_context = browser.new_context(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1.5, reduced_motion="reduce")
    admin_context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(BASE) else route.abort())
    admin = admin_context.new_page()
    login(admin, "admin.demo@sehatwarga.test", "AdminDemo123!")
    shot(admin, "admin", "h1")
    go(admin, f"/admin/services/{service_id}")
    verify = admin.locator('form[action$="/verify"]')
    verify.scroll_into_view_if_needed()
    shot(admin, "admin-verify", 'form[action$="/verify"] button')
    submit(admin, verify)
    schedule = admin.locator('form[action$="/schedule"]')
    schedule.locator("#scheduled_date").fill(day.isoformat())
    schedule.locator("#scheduled_time").fill("09:30")
    schedule.locator("#note").fill("Pemeriksaan umum · data simulasi.")
    schedule.locator('button[type="submit"]').evaluate('(element) => element.scrollIntoView({block:"center",behavior:"instant"})')
    shot(admin, "admin-schedule", 'form[action$="/schedule"] button')
    submit(admin, schedule)
    expect(admin.get_by_text("Dijadwalkan", exact=False).first).to_be_visible()
    go(citizen, "/citizen/services")
    shot(citizen, "history", f'a[href$="/services/{service_id}"]')
    go(citizen, f"/citizen/services/{service_id}")
    shot(citizen, "scheduled", "text=09:30")

    go(citizen, "/citizen/contributions")
    shot(citizen, "bills", f'a[href$="/contributions/{contribution}"]')
    go(citizen, f"/citizen/contributions/{contribution}/pay")
    form = citizen.locator('form[action$="/pay"]')
    options = form.locator("#payment_method option")
    form.locator("#payment_method").select_option(options.nth(1).get_attribute("value"))
    form.locator("#agreement").check()
    shot(citizen, "pay", "#payment_method", scroll=487)
    submit(citizen, form)
    if not citizen.url.rsplit("/", 1)[-1].isdigit() or "/payments/" not in citizen.url:
        go(citizen, "/citizen/payments")
        citizen.locator('a[href*="/payments/"]').first.click()
        citizen.wait_for_load_state("load")
    shot(citizen, "receipt", "h1")
    go(citizen, "/citizen/complaints/create")
    citizen.locator("#subject").fill("Pertanyaan tentang riwayat iuran")
    citizen.locator("#message").fill("Di menu mana saya bisa membuka rincian pembayaran lama?")
    shot(citizen, "complaint", "#subject", scroll=250)
    submit(citizen, citizen.locator('form[action$="/create"]'))
    expect(citizen).to_have_url(re.compile(r"/citizen/complaints/\d+$"))
    complaint = citizen.url.rsplit("/", 1)[1]
    go(admin, f"/admin/complaints/{complaint}")
    submit(admin, admin.locator('form[action$="/start"]'))
    admin.locator("#resolve_response").fill("Buka Administrasi, pilih Iuran, lalu buka Riwayat Pembayaran.")
    submit(admin, admin.locator('form[action$="/resolve"]'))
    go(citizen, f"/citizen/complaints/{complaint}")
    expect(citizen.get_by_text("Buka Administrasi, pilih Iuran", exact=False)).to_be_visible()
    shot(citizen, "reply", "text=Buka Administrasi, pilih Iuran", scroll=240)

    go(citizen, "/assistant")
    citizen.locator("#chat-input").fill("Bagaimana cara melihat riwayat iuran?")
    shot(citizen, "assistant-ask", "#chat-input")
    citizen.locator("#chat-submit").click()
    expect(citizen.locator("#chat-messages")).to_contain_text("iuran", ignore_case=True)
    expect(citizen.locator("#chat-messages .assistant-row .message-text").last).to_be_visible(timeout=5000)
    shot(citizen, "assistant-answer", "#chat-messages .assistant-row:last-child .message-text")
    citizen.locator("#chat-input").fill("Bagaimana cara melihat status layanan dan pengajuan layanan SehatWarga?")
    shot(citizen, "assistant-ask2", "#chat-input")
    citizen.locator("#chat-submit").click()
    answers = citizen.locator("#chat-messages .assistant-row .message-text")
    expect(answers).to_have_count(2)
    expect(answers.last).to_contain_text("status", ignore_case=True)
    shot(citizen, "assistant-answer2", "#chat-messages .assistant-row:last-child .message-text")
    thread = citizen.locator("#chat-history a").first.get_attribute("href")
    go(citizen, thread.removeprefix(BASE))
    expect(citizen.locator("#chat-messages .assistant-row .message-text")).to_have_count(2)
    shot(citizen, "assistant-history", "#chat-history a")
    context.close()
    admin_context.close()


def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    app = preview_app()
    ids = prepare(app)
    server = make_server("127.0.0.1", 5071, app, threaded=True, request_handler=QuietHandler)
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as playwright:
            browser_paths = sorted((ROOT / "node_modules/.remotion").glob("**/chrome-headless-shell"))
            executable = next((str(path) for path in browser_paths if path.is_file()), None)
            browser = playwright.chromium.launch(executable_path=executable, args=["--no-sandbox"])
            capture(browser, *ids)
    finally:
        server.shutdown()
        (PROJECT / "src/shots.json").write_text(json.dumps(SHOTS, indent=2) + "\n")


if __name__ == "__main__":
    main()
