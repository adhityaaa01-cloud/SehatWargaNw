from datetime import datetime
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.dialects.mysql import insert as mysql_insert
from sqlalchemy.dialects.sqlite import insert as sqlite_insert

from app.extensions import db
from app.models.clinic_session import ClinicSession, QueueCounter, QueueTicket

DAYS = ("Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu")


def booking_session(facility_id, service_type, day, session_id):
    configured = select(ClinicSession.id).where(ClinicSession.facility_id == facility_id).limit(1)
    if not session_id and db.session.scalar(configured) is None:
        return None
    slot = db.session.get(ClinicSession, session_id) if session_id else None
    if not slot or not slot.active or slot.facility_id != facility_id or slot.service_type != service_type or slot.weekday != day.weekday():
        raise ValueError("Pilih sesi poli yang tersedia untuk faskes, layanan, dan tanggal kunjungan.")
    now = datetime.now(ZoneInfo("Asia/Jakarta"))
    if datetime.combine(day, slot.closes) <= now.replace(tzinfo=None):
        raise ValueError("Sesi poli sudah berakhir. Pilih tanggal atau sesi lain.")
    return slot


def assign_number(service_request, slot, day):
    values = dict(session_id=slot.id, visit_date=day, last_number=1)
    increment = QueueCounter.last_number + 1
    if db.session.get_bind().dialect.name == "sqlite":
        statement = sqlite_insert(QueueCounter).values(**values).on_conflict_do_update(
            index_elements=["session_id", "visit_date"], set_={"last_number": increment})
    else:
        statement = mysql_insert(QueueCounter).values(**values).on_duplicate_key_update(last_number=increment)
    db.session.execute(statement)
    number = db.session.scalar(select(QueueCounter.last_number).filter_by(session_id=slot.id, visit_date=day).with_for_update())
    ticket = service_request.queue_ticket or QueueTicket(request_id=service_request.id)
    ticket.session_id, ticket.visit_date, ticket.number = slot.id, day, number
    db.session.add(ticket)


def reschedule_ticket(req, day, clock):
    ticket = req.queue_ticket
    if not ticket:
        return
    if clock is None:
        raise ValueError("Jam kunjungan wajib diisi untuk booking poli.")
    original = ticket.session
    slot = db.session.scalar(select(ClinicSession).filter_by(facility_id=req.health_facility_id,
        clinic=original.clinic, service_type=req.service_type, weekday=day.weekday(), active=True)
        .where(ClinicSession.opens <= clock, ClinicSession.closes > clock))
    if not slot:
        raise ValueError("Jam kunjungan berada di luar sesi aktif poli ini.")
    if slot.id != ticket.session_id or day != ticket.visit_date:
        assign_number(req, slot, day)
