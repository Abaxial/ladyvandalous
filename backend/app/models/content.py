from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base


class HeroContent(Base):
    __tablename__ = "hero_content"

    id = Column(Integer, primary_key=True, index=True)
    headline = Column(Text, nullable=False, default="")
    subheadline = Column(Text, nullable=False, default="")
    cta_text = Column(String(100), nullable=False, default="Shop Now")
    cta_link = Column(String(255), nullable=False, default="/products")
    background_image = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True)
    scheduled_publish_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class AboutPage(Base):
    __tablename__ = "about_page"

    id = Column(Integer, primary_key=True, index=True)
    content = Column(Text, nullable=False, default="")
    last_published_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class FAQCategory(Base):
    __tablename__ = "faq_categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)


class FAQ(Base):
    __tablename__ = "faqs"

    id = Column(Integer, primary_key=True, index=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    category_id = Column(Integer, ForeignKey("faq_categories.id"), nullable=True)
    sort_order = Column(Integer, default=0)
    is_published = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    category = relationship("FAQCategory")
