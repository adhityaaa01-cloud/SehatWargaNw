from datetime import datetime

from app.extensions import db


class NoticeRead(db.Model):
    __tablename__ = "notice_reads"
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), primary_key=True)
    entry_key = db.Column(db.String(120), primary_key=True)


class Announcement(db.Model):
    __tablename__ = "announcements"
    id = db.Column(db.Integer, primary_key=True)
    author_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    audience = db.Column(db.String(16), nullable=False)
    recipient_id = db.Column(db.Integer, db.ForeignKey("users.id"))
    title = db.Column(db.String(120), nullable=False)
    body = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(20), nullable=False)
    priority = db.Column(db.String(16), nullable=False)
    available_at = db.Column(db.DateTime, nullable=False, index=True)
    expires_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
