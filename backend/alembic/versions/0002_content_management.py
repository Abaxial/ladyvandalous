"""Add content management tables

Revision ID: 0002
Revises: 0001
Create Date: 2024-01-14 15:00:00.000000

"""
from alembic import op
import sqlalchemy as sa

revision = '0002'
down_revision = '0001'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'hero_content',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('headline', sa.Text(), nullable=False, default=''),
        sa.Column('subheadline', sa.Text(), nullable=False, default=''),
        sa.Column('cta_text', sa.String(100), nullable=False, default='Shop Now'),
        sa.Column('cta_link', sa.String(255), nullable=False, default='/products'),
        sa.Column('background_image', sa.String(500), nullable=True),
        sa.Column('is_active', sa.Boolean(), default=True),
        sa.Column('scheduled_publish_at', sa.DateTime(), nullable=True),
        sa.Column('created_at', sa.DateTime()),
        sa.Column('updated_at', sa.DateTime()),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_hero_content_id'), 'hero_content', ['id'], unique=False)

    op.create_table(
        'about_page',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('content', sa.Text(), nullable=False, default=''),
        sa.Column('last_published_at', sa.DateTime(), nullable=True),
        sa.Column('created_at', sa.DateTime()),
        sa.Column('updated_at', sa.DateTime()),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_about_page_id'), 'about_page', ['id'], unique=False)

    op.create_table(
        'faq_categories',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(100), nullable=False),
        sa.Column('sort_order', sa.Integer(), default=0),
        sa.Column('created_at', sa.DateTime()),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_faq_categories_id'), 'faq_categories', ['id'], unique=False)

    op.create_table(
        'faqs',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('question', sa.Text(), nullable=False),
        sa.Column('answer', sa.Text(), nullable=False),
        sa.Column('category_id', sa.Integer(), nullable=True),
        sa.Column('sort_order', sa.Integer(), default=0),
        sa.Column('is_published', sa.Boolean(), default=True),
        sa.Column('created_at', sa.DateTime()),
        sa.Column('updated_at', sa.DateTime()),
        sa.ForeignKeyConstraint(['category_id'], ['faq_categories.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_faqs_id'), 'faqs', ['id'], unique=False)


def downgrade() -> None:
    op.drop_table('faqs')
    op.drop_table('faq_categories')
    op.drop_table('about_page')
    op.drop_table('hero_content')
