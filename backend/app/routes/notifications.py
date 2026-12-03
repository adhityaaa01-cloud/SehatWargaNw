from datetime import datetime
from flask import Blueprint, abort, flash, redirect, render_template, request, url_for
from flask_login import current_user
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from app.decorators import role_required
from app.extensions import db
from app.models import Payment, User
from app.models.notification import Announcement, NoticeRead
from app.services.notification_service import CATEGORIES, PRIORITIES, inbox, local_to_utc, utc_now

bp = Blueprint("notifications", __name__, url_prefix="/notifications")


@bp.after_request
def private_response(response):
    response.cache_control.private = True
    response.cache_control.no_store = True
    return response


@bp.get("")
@role_required("admin", "citizen")
def index():
    recipient = None
    if current_user.role == "admin" and "recipient" in request.args:
        recipient = db.first_or_404(select(User).filter_by(
            id=request.args.get("recipient", type=int), role="citizen", is_active=True))
    entries = inbox(current_user)
    return render_template("notifications.html", entries=entries, priorities=PRIORITIES, categories=CATEGORIES, recipient=recipient)


@bp.get("/count")
@role_required("admin", "citizen")
def count():
    unread = [item for item in inbox(current_user) if not item.read]
    payload = {"unread": len(unread)}
    if request.args.get("popup") == "1":
        payload["popup_enabled"] = current_user.popup_enabled
        payload["notifications"] = [
            {"key": item.key, "title": item.title, "body": item.body[:200],
             "category": item.category, "priority": item.priority, "action": url_for(".read", key=item.key)}
            for item in unread
        ] if current_user.popup_enabled else []
    return payload


@bp.post("/read/<key>")
@role_required("admin", "citizen")
def read(key):
    entry = next((item for item in inbox(current_user) if item.key == key), None)
    if entry is None:
        abort(404)
    if not entry.read:
        db.session.add(NoticeRead(user_id=current_user.id, entry_key=key))
        try:
            db.session.commit()
        except IntegrityError:
            db.session.rollback()
            if not db.session.get(NoticeRead, (current_user.id, key)):
                raise
    return redirect(entry.link or url_for(".index"))


@bp.post("/popup")
@role_required("admin", "citizen")
def popup_preference():
    enabled = request.form.get("enabled")
    if enabled not in ("0", "1"):
        abort(400)
    current_user.popup_enabled = enabled == "1"
    db.session.commit()
    return redirect(url_for(".index"))


@bp.post("/promo")
@role_required("citizen")
def promo():
    current_user.promo_since = (current_user.promo_since or utc_now()) if request.form.get("enabled") else None
    db.session.commit()
    return redirect(url_for(".index"))


@bp.post("/review/<int:payment_id>")
@role_required("admin")
def review(payment_id):
    if not db.session.get(Payment, payment_id):
        abort(404)
    db.session.execute(update(Payment).where(Payment.id == payment_id, Payment.reviewed_by.is_(None)).values(reviewed_by=current_user.id))
    db.session.commit()
    flash("Pemeriksaan pembayaran selesai.", "success")
    return redirect(url_for(".index"))


@bp.post("/announce")
@role_required("admin")
def announce():
    data = request.form
    title, body = data.get("title", "").strip(), data.get("body", "").strip()
    audience, category, priority = (data.get(k) for k in ("audience", "category", "priority"))
    if not (0 < len(title) <= 120 and 0 < len(body) <= 2000 and audience in ("citizen", "admin", "individual")
            and category in CATEGORIES and priority in PRIORITIES):
        abort(400)
    recipient_id = None
    email = data.get("email", "").strip().lower()
    raw_id = data.get("user_id", "").strip()
    if audience != "individual" and (email or raw_id):
        flash("Pilih Satu warga untuk mengirim ke ID pengguna atau email yang diisi.", "warning")
        return redirect(url_for(".index"))
    if audience == "individual":
        if raw_id.isascii() and raw_id.isdecimal() and len(raw_id) <= 10 and email:
            recipient_id = db.session.scalar(select(User.id).filter_by(
                id=int(raw_id), email=email, role="citizen", is_active=True))
        if recipient_id is None:
            flash("Pesan belum dikirim. Pastikan ID pengguna dan email cocok dengan akun warga yang aktif.", "warning")
            return redirect(url_for(".index"))
    now = utc_now()
    try:
        start, end = [local_to_utc(datetime.strptime(data[k], "%Y-%m-%dT%H:%M")) if data.get(k) else None
                      for k in ("start", "end")]
    except ValueError:
        abort(400)
    start = max(start or now, now)
    if (end and end <= start) or (category == "Promo" and audience == "admin"):
        flash("Periksa waktu berakhir dan sasaran promo. Promo hanya untuk warga.", "warning")
        return redirect(url_for(".index"))
    db.session.add(Announcement(author_id=current_user.id, recipient_id=recipient_id, audience=audience,
                   title=title, body=body, category=category, priority=priority, available_at=start, expires_at=end))
    db.session.commit()
    flash("Pengumuman tersimpan dan akan tampil sesuai jadwal.", "success")
    return redirect(url_for(".index"))
