"""Weekly clinic sessions and per-session daily queues."""
from alembic import op
import sqlalchemy as sa

revision = "0d36be7f4a19"
down_revision = "d4129a0ae671"
branch_labels = depends_on = None


def upgrade():
    op.create_table("clinic_sessions",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("facility_id", sa.Integer, sa.ForeignKey("health_facilities.id"), nullable=False),
        sa.Column("clinic", sa.String(80), nullable=False),
        sa.Column("service_type", sa.String(30), nullable=False),
        sa.Column("weekday", sa.Integer, nullable=False),
        sa.Column("opens", sa.Time, nullable=False),
        sa.Column("closes", sa.Time, nullable=False),
        sa.Column("active", sa.Boolean, nullable=False))
    op.create_index("ix_clinic_sessions_facility_id", "clinic_sessions", ["facility_id"])
    op.create_table("clinic_queue_counters",
        sa.Column("session_id", sa.Integer, sa.ForeignKey("clinic_sessions.id"), primary_key=True),
        sa.Column("visit_date", sa.Date, primary_key=True),
        sa.Column("last_number", sa.Integer, nullable=False))
    op.create_table("clinic_queue_tickets",
        sa.Column("request_id", sa.Integer, sa.ForeignKey("service_requests.id"), primary_key=True),
        sa.Column("session_id", sa.Integer, sa.ForeignKey("clinic_sessions.id"), nullable=False),
        sa.Column("visit_date", sa.Date, nullable=False),
        sa.Column("number", sa.Integer, nullable=False),
        sa.UniqueConstraint("session_id", "visit_date", "number", name="uq_clinic_date_number"))


def downgrade():
    op.drop_table("clinic_queue_tickets")
    op.drop_table("clinic_queue_counters")
    op.drop_table("clinic_sessions")
