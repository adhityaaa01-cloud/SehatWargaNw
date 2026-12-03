"""Project the current account's inbox from committed business records."""
from dataclasses import dataclass
from datetime import UTC, datetime, time, timedelta
from zoneinfo import ZoneInfo

from flask import url_for
from sqlalchemy import or_, select
from app.extensions import db
from app.models import Complaint, Contribution, Participant, Payment, ServiceHistory, ServiceRequest
from app.models.notification import Announcement, NoticeRead
from app.services.service_request_service import VALID_STATUSES
from app.services.complaint_service import COMPLAINT_STATUS_LABELS
from app.services.payment_service import PAYMENT_STATUS_LABELS

WIB = ZoneInfo("Asia/Jakarta")
CATEGORIES = ("Umum", "Booking", "Pembayaran", "Layanan", "Pengaduan", "Sistem", "Promo")
PRIORITIES = ("Penting", "Standar", "Rendah")


def utc_now():
    return datetime.now(UTC).replace(tzinfo=None)


def local_to_utc(value):
    return value.replace(tzinfo=WIB).astimezone(UTC).replace(tzinfo=None)


@dataclass
class Notice:
    key: str
    at: datetime
    title: str
    category: str
    priority: str = "Standar"
    link: str = ""
    body: str = ""
    payment_id: int | None = None
    read: bool = False


def citizen_entries(user, now):
    if not user.participant:
        return
    owner = user.participant.id
    requests = select(ServiceRequest).filter_by(participant_id=owner, status="SCHEDULED")
    for req in db.session.scalars(requests):
        if not req.scheduled_date or not req.scheduled_time:
            continue
        visit = local_to_utc(datetime.combine(req.scheduled_date, req.scheduled_time))
        if visit <= now:
            continue
        for hours, label in ((72, "H-3 hari"), (24, "H-1 hari"), (8, "H-8 jam"), (1, "H-1 jam")):
            at = visit - timedelta(hours=hours)
            if req.updated_at <= at <= now:
                yield Notice(f"booking-{req.id}-{visit:%Y%m%d%H%M}-{hours}", at,
                             f"Kunjungan {req.request_number} · {label}", "Booking", "Penting",
                             url_for("citizen.service_request_detail", request_id=req.id),
                             f"Jadwal kunjungan {req.scheduled_date:%d/%m/%Y}, {req.scheduled_time:%H:%M} WIB.")
    bills = select(Contribution).where(Contribution.participant_id == owner, Contribution.status.in_(("UNPAID", "OVERDUE")))
    for bill in db.session.scalars(bills):
        for days, label in ((-3, "pengingat H-3"), (-1, "pengingat H-1"), (1, "melewati jatuh tempo")):
            at = local_to_utc(datetime.combine(bill.due_date + timedelta(days=days), time(9)))
            if (bill.created_at <= at or days == 1) and at <= now:
                yield Notice(f"bill-{bill.id}-{bill.due_date}-{days}", at,
                             f"Iuran {bill.billing_period:%m/%Y} {label}", "Pembayaran", "Penting",
                             url_for("citizen.contribution_detail", contribution_id=bill.id),
                             f"Tanggal jatuh tempo {bill.due_date:%d/%m/%Y}.")
    history = select(ServiceHistory, ServiceRequest.request_number).join(ServiceRequest).where(ServiceRequest.participant_id == owner)
    for event, number in db.session.execute(history):
        yield Notice(f"service-{event.id}", event.created_at, f"{number} · {VALID_STATUSES.get(event.status, event.status)}",
                     "Layanan", link=url_for("citizen.service_request_detail", request_id=event.service_request_id))
    payments = select(Payment).join(Contribution).where(Contribution.participant_id == owner)
    for payment in db.session.scalars(payments):
        yield Notice(f"payment-{payment.id}-{payment.status}", payment.created_at,
                     f"{payment.payment_number} · {PAYMENT_STATUS_LABELS.get(payment.status, payment.status)}",
                     "Pembayaran", link=url_for("citizen.payment_detail", payment_id=payment.id))


def admin_entries():
    for payment in db.session.scalars(select(Payment).where(Payment.reviewed_by.is_(None))):
        yield Notice(f"review-{payment.id}", payment.created_at, f"Periksa pembayaran {payment.payment_number}",
                     "Pembayaran", "Penting", url_for("admin.contribution_detail", contribution_id=payment.contribution_id),
                     payment_id=payment.id)
    for req in db.session.scalars(select(ServiceRequest).where(ServiceRequest.status.in_(("SUBMITTED", "VERIFIED")))):
        action = "Verifikasi pengajuan" if req.status == "SUBMITTED" else "Tetapkan jadwal"
        yield Notice(f"action-{req.id}-{req.status}", req.updated_at, f"{action} · {req.request_number}", "Booking",
                     link=url_for("admin.service_detail", request_id=req.id))


def inbox(user, now=None):
    now = now or utc_now()
    admin = user.role == "admin"
    entries = list(admin_entries() if admin else citizen_entries(user, now))
    complaints = select(Complaint)
    complaints = complaints.where(Complaint.status.in_(("OPEN", "IN_PROGRESS"))) if admin else complaints.filter_by(user_id=user.id)
    for item in db.session.scalars(complaints):
        entries.append(Notice(f"complaint-{item.id}-{item.status}", item.updated_at,
                              f"{item.ticket_number} · {COMPLAINT_STATUS_LABELS.get(item.status, item.status)}", "Pengaduan",
                              link=url_for("admin.complaint_detail" if admin else "citizen.complaint_detail", complaint_id=item.id)))
    messages = select(Announcement).where(Announcement.available_at <= now,
        or_(Announcement.expires_at.is_(None), Announcement.expires_at > now),
        or_(Announcement.audience == user.role, Announcement.recipient_id == user.id))
    for msg in db.session.scalars(messages):
        if msg.category == "Promo" and (not user.promo_since or user.promo_since > msg.available_at):
            continue
        entries.append(Notice(f"message-{msg.id}", msg.available_at, msg.title, msg.category, msg.priority, body=msg.body))
    reads = set(db.session.scalars(select(NoticeRead.entry_key).filter_by(user_id=user.id)))
    for entry in entries:
        entry.read = entry.key in reads
    return sorted(entries, key=lambda entry: (entry.at, entry.key), reverse=True)
