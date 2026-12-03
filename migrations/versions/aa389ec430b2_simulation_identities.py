"""Optional simulation identities for existing participants."""
from alembic import op
import sqlalchemy as sa

revision = "aa389ec430b2"
down_revision = "0d36be7f4a19"
branch_labels = depends_on = None


def upgrade():
    op.create_table("simulation_identities",
        sa.Column("participant_id", sa.Integer(), sa.ForeignKey("participants.id"), primary_key=True),
        sa.Column("nik", sa.String(16), nullable=False),
        sa.Column("birthplace", sa.String(100), nullable=False),
        sa.Column("domicile", sa.String(100), nullable=False),
        sa.UniqueConstraint("nik", name="uq_simulation_identities_nik"))


def downgrade():
    op.drop_table("simulation_identities")
