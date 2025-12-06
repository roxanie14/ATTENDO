"""Add name column to Employee

Revision ID: d3d9dc8b7037
Revises: 
Create Date: 2025-10-26 13:56:32.350044

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql
from sqlalchemy import inspect

# revision identifiers, used by Alembic.
revision = 'd3d9dc8b7037'
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    conn = op.get_bind()
    inspector = inspect(conn)

    # --- admins table ---
    with op.batch_alter_table('admins', schema=None) as batch_op:
        batch_op.alter_column('password',
                              existing_type=mysql.VARCHAR(length=255),
                              type_=sa.String(length=120),
                              existing_nullable=False)

    # --- attendance table ---
    attendance_columns = [c['name'] for c in inspector.get_columns('attendance')]
    with op.batch_alter_table('attendance', schema=None) as batch_op:
        if 'name' not in attendance_columns:
            batch_op.add_column(sa.Column('name', sa.String(length=120), nullable=True))
        batch_op.alter_column('date',
                              existing_type=mysql.VARCHAR(length=120),
                              type_=sa.String(length=10),
                              nullable=False)
        batch_op.alter_column('time_in',
                              existing_type=mysql.VARCHAR(length=50),
                              type_=sa.String(length=5),
                              existing_nullable=True)
        batch_op.alter_column('time_out',
                              existing_type=mysql.VARCHAR(length=50),
                              type_=sa.String(length=5),
                              existing_nullable=True)
        batch_op.alter_column('status',
                              existing_type=mysql.VARCHAR(length=120),
                              type_=sa.String(length=20),
                              existing_nullable=True)
        batch_op.alter_column('location',
                              existing_type=mysql.VARCHAR(length=300),
                              type_=sa.String(length=50),
                              existing_nullable=True)
        # drop columns if exist
        if 'photo_in' in attendance_columns:
            batch_op.drop_column('photo_in')
        if 'photo_out' in attendance_columns:
            batch_op.drop_column('photo_out')

    # --- employees table ---
    employee_columns = [c['name'] for c in inspector.get_columns('employees')]
    with op.batch_alter_table('employees', schema=None) as batch_op:
        if 'name' not in employee_columns:
            batch_op.add_column(sa.Column('name', sa.String(length=120), nullable=True))
        if 'photo' in employee_columns:
            batch_op.drop_column('photo')

    # --- leaves table ---
    leaves_columns = [c['name'] for c in inspector.get_columns('leaves')]
    with op.batch_alter_table('leaves', schema=None) as batch_op:
        batch_op.alter_column('type',
                              existing_type=mysql.VARCHAR(length=120),
                              type_=sa.String(length=50),
                              nullable=False)
        batch_op.alter_column('start_date',
                              existing_type=mysql.VARCHAR(length=120),
                              type_=sa.String(length=10),
                              nullable=False)
        batch_op.alter_column('end_date',
                              existing_type=mysql.VARCHAR(length=120),
                              type_=sa.String(length=10),
                              nullable=False)
        batch_op.alter_column('reason',
                              existing_type=mysql.VARCHAR(length=500),
                              type_=sa.String(length=255),
                              existing_nullable=True)
        batch_op.alter_column('status',
                              existing_type=mysql.VARCHAR(length=50),
                              type_=sa.String(length=20),
                              existing_nullable=True)
        if 'days' in leaves_columns:
            batch_op.drop_column('days')
        if 'created_at' in leaves_columns:
            batch_op.drop_column('created_at')

    # --- Optional: drop tables (commented out) ---
    # op.drop_table('holidays')
    # op.drop_table('notifications')


def downgrade():
    conn = op.get_bind()
    inspector = inspect(conn)

    # --- leaves table ---
    leaves_columns = [c['name'] for c in inspector.get_columns('leaves')]
    with op.batch_alter_table('leaves', schema=None) as batch_op:
        if 'created_at' not in leaves_columns:
            batch_op.add_column(sa.Column('created_at', mysql.DATETIME(), nullable=True))
        if 'days' not in leaves_columns:
            batch_op.add_column(sa.Column('days', mysql.INTEGER(display_width=11), autoincrement=False, nullable=True))
        batch_op.alter_column('status',
                              existing_type=sa.String(length=20),
                              type_=mysql.VARCHAR(length=50),
                              existing_nullable=True)
        batch_op.alter_column('reason',
                              existing_type=sa.String(length=255),
                              type_=mysql.VARCHAR(length=500),
                              existing_nullable=True)
        batch_op.alter_column('end_date',
                              existing_type=sa.String(length=10),
                              type_=mysql.VARCHAR(length=120),
                              nullable=True)
        batch_op.alter_column('start_date',
                              existing_type=sa.String(length=10),
                              type_=mysql.VARCHAR(length=120),
                              nullable=True)
        batch_op.alter_column('type',
                              existing_type=sa.String(length=50),
                              type_=mysql.VARCHAR(length=120),
                              nullable=True)

    # --- employees table ---
    employees_columns = [c['name'] for c in inspector.get_columns('employees')]
    with op.batch_alter_table('employees', schema=None) as batch_op:
        if 'photo' not in employees_columns:
            batch_op.add_column(sa.Column('photo', mysql.VARCHAR(length=300), nullable=True))
        if 'name' in employees_columns:
            batch_op.drop_column('name')

    # --- attendance table ---
    attendance_columns = [c['name'] for c in inspector.get_columns('attendance')]
    with op.batch_alter_table('attendance', schema=None) as batch_op:
        if 'photo_out' not in attendance_columns:
            batch_op.add_column(sa.Column('photo_out', mysql.VARCHAR(length=300), nullable=True))
        if 'photo_in' not in attendance_columns:
            batch_op.add_column(sa.Column('photo_in', mysql.VARCHAR(length=300), nullable=True))
        batch_op.alter_column('location',
                              existing_type=sa.String(length=50),
                              type_=mysql.VARCHAR(length=300),
                              existing_nullable=True)
        batch_op.alter_column('status',
                              existing_type=sa.String(length=20),
                              type_=mysql.VARCHAR(length=120),
                              existing_nullable=True)
        batch_op.alter_column('time_out',
                              existing_type=sa.String(length=5),
                              type_=mysql.VARCHAR(length=50),
                              existing_nullable=True)
        batch_op.alter_column('time_in',
                              existing_type=sa.String(length=5),
                              type_=mysql.VARCHAR(length=50),
                              existing_nullable=True)
        batch_op.alter_column('date',
                              existing_type=sa.String(length=10),
                              type_=mysql.VARCHAR(length=120),
                              nullable=True)
        if 'name' in attendance_columns:
            batch_op.drop_column('name')

    # --- admins table ---
    with op.batch_alter_table('admins', schema=None) as batch_op:
        batch_op.alter_column('password',
                              existing_type=sa.String(length=120),
                              type_=mysql.VARCHAR(length=255),
                              existing_nullable=False)

    # --- recreate dropped tables ---
    op.create_table('notifications',
        sa.Column('id', mysql.INTEGER(display_width=11), autoincrement=True, nullable=False),
        sa.Column('employee_id', mysql.INTEGER(display_width=11), autoincrement=False, nullable=False),
        sa.Column('message', mysql.VARCHAR(length=500), nullable=True),
        sa.Column('is_read', mysql.TINYINT(display_width=1), autoincrement=False, nullable=True),
        sa.Column('created_at', mysql.DATETIME(), nullable=True),
        sa.ForeignKeyConstraint(['employee_id'], ['employees.id'], name='notifications_ibfk_1'),
        sa.PrimaryKeyConstraint('id'),
        mysql_collate='utf8mb4_uca1400_ai_ci',
        mysql_default_charset='utf8mb4',
        mysql_engine='InnoDB'
    )
    op.create_table('holidays',
        sa.Column('id', mysql.INTEGER(display_width=11), autoincrement=True, nullable=False),
        sa.Column('date', mysql.VARCHAR(length=20), nullable=True),
        sa.Column('name', mysql.VARCHAR(length=200), nullable=True),
        sa.Column('year', mysql.INTEGER(display_width=11), autoincrement=False, nullable=True),
        sa.PrimaryKeyConstraint('id'),
        mysql_collate='utf8mb4_uca1400_ai_ci',
        mysql_default_charset='utf8mb4',
        mysql_engine='InnoDB'
    )
