from app.extensions import db


class ClinicSession(db.Model):
    __tablename__ = "clinic_sessions"
    id = db.Column(db.Integer, primary_key=True)
    facility_id = db.Column(db.Integer, db.ForeignKey("health_facilities.id"), nullable=False, index=True)
    clinic = db.Column(db.String(80), nullable=False)
    service_type = db.Column(db.String(30), nullable=False)
    weekday = db.Column(db.Integer, nullable=False)
    opens = db.Column(db.Time, nullable=False)
    closes = db.Column(db.Time, nullable=False)
    active = db.Column(db.Boolean, nullable=False, default=True)


class QueueCounter(db.Model):
    __tablename__ = "clinic_queue_counters"
    session_id = db.Column(db.Integer, db.ForeignKey("clinic_sessions.id"), primary_key=True)
    visit_date = db.Column(db.Date, primary_key=True)
    last_number = db.Column(db.Integer, nullable=False)


class QueueTicket(db.Model):
    __tablename__ = "clinic_queue_tickets"
    __table_args__ = (db.UniqueConstraint("session_id", "visit_date", "number", name="uq_clinic_date_number"),)
    request_id = db.Column(db.Integer, db.ForeignKey("service_requests.id"), primary_key=True)
    session_id = db.Column(db.Integer, db.ForeignKey("clinic_sessions.id"), nullable=False)
    visit_date = db.Column(db.Date, nullable=False)
    number = db.Column(db.Integer, nullable=False)
    session = db.relationship("ClinicSession")
