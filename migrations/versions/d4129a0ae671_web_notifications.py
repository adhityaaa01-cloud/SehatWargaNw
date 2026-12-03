"""In-app notices, payment reviews, and confirmed visit times."""
from alembic import op
import sqlalchemy as sa

revision = "d4129a0ae671"
down_revision = "719ac5314abe"
branch_labels = depends_on = None


def upgrade():
    op.add_column("service_requests", sa.Column("scheduled_time", sa.Time()))
    op.add_column("users", sa.Column("promo_since", sa.DateTime()))
    with op.batch_alter_table("payments") as batch:
        batch.add_column(sa.Column("reviewed_by", sa.Integer()))
        batch.create_foreign_key("fk_payment_reviewer", "users", ["reviewed_by"], ["id"])
    op.create_table("notice_reads",
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id"), primary_key=True),
        sa.Column("entry_key", sa.String(120), primary_key=True))
    op.create_table("announcements",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("author_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("audience", sa.String(16), nullable=False),
        sa.Column("recipient_id", sa.Integer(), sa.ForeignKey("users.id")),
        sa.Column("title", sa.String(120), nullable=False),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("category", sa.String(20), nullable=False),
        sa.Column("priority", sa.String(16), nullable=False),
        sa.Column("available_at", sa.DateTime(), nullable=False),
        sa.Column("expires_at", sa.DateTime()),
        sa.Column("created_at", sa.DateTime(), nullable=False))
    op.create_index("ix_announcements_available_at", "announcements", ["available_at"])


def downgrade():
    op.drop_table("announcements")
    op.drop_table("notice_reads")
    with op.batch_alter_table("payments") as batch:
        batch.drop_constraint("fk_payment_reviewer", type_="foreignkey")
        batch.drop_column("reviewed_by")
    op.drop_column("users", "promo_since")
    op.drop_column("service_requests", "scheduled_time")
