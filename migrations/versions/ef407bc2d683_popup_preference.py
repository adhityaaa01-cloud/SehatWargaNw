"""Store notification popup preference per account."""
from alembic import op
import sqlalchemy as sa

revision = "ef407bc2d683"
down_revision = "aa389ec430b2"
branch_labels = depends_on = None


def upgrade():
    op.add_column("users", sa.Column("popup_enabled", sa.Boolean(), nullable=False, server_default=sa.true()))


def downgrade():
    op.drop_column("users", "popup_enabled")
