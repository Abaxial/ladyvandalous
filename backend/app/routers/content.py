from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import update
from datetime import datetime
from typing import List

from app.core.database import get_db
from app.schemas.content import (
    HeroContentCreate,
    HeroContentUpdate,
    HeroContentResponse,
    AboutPageUpdate,
    AboutPageResponse,
    FAQCategoryCreate,
    FAQCategoryUpdate,
    FAQCategoryResponse,
    FAQCreate,
    FAQUpdate,
    FAQResponse,
)
from app.models.content import HeroContent, AboutPage, FAQCategory, FAQ

router = APIRouter(prefix="/content", tags=["content"])


@router.get("/hero", response_model=HeroContentResponse)
def get_hero_content(db: Session = Depends(get_db)):
    hero = db.query(HeroContent).filter(HeroContent.is_active == True).first()
    if not hero:
        hero = HeroContent()
        db.add(hero)
        db.commit()
        db.refresh(hero)
    return hero


@router.put("/hero", response_model=HeroContentResponse)
def update_hero_content(
    hero_update: HeroContentUpdate,
    db: Session = Depends(get_db)
):
    hero = db.query(HeroContent).filter(HeroContent.is_active == True).first()
    if not hero:
        hero = HeroContent()
        db.add(hero)
        db.commit()
        db.refresh(hero)
    
    update_data = hero_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(hero, field, value)
    
    db.query(HeroContent).filter(HeroContent.id == hero.id).update({"updated_at": datetime.utcnow()})
    db.commit()
    db.refresh(hero)
    return hero


@router.post("/hero/publish", response_model=HeroContentResponse)
def publish_hero_content(db: Session = Depends(get_db)):
    hero = db.query(HeroContent).filter(HeroContent.is_active == True).first()
    if not hero:
        hero = HeroContent()
        db.add(hero)
        db.commit()
        db.refresh(hero)
    
    db.query(HeroContent).filter(HeroContent.id == hero.id).update({
        "scheduled_publish_at": None,
        "updated_at": datetime.utcnow()
    })
    db.commit()
    db.refresh(hero)
    return hero


@router.get("/about", response_model=AboutPageResponse)
def get_about_page(db: Session = Depends(get_db)):
    about = db.query(AboutPage).first()
    if not about:
        about = AboutPage()
        db.add(about)
        db.commit()
        db.refresh(about)
    return about


@router.put("/about", response_model=AboutPageResponse)
def update_about_page(
    about_update: AboutPageUpdate,
    db: Session = Depends(get_db)
):
    about = db.query(AboutPage).first()
    if not about:
        about = AboutPage()
        db.add(about)
        db.commit()
        db.refresh(about)
    
    if about_update.content is not None:
        db.query(AboutPage).filter(AboutPage.id == about.id).update({
            "content": about_update.content,
            "updated_at": datetime.utcnow()
        })
        db.commit()
        db.refresh(about)
    else:
        db.query(AboutPage).filter(AboutPage.id == about.id).update({"updated_at": datetime.utcnow()})
        db.commit()
        db.refresh(about)
    
    return about


@router.post("/about/publish", response_model=AboutPageResponse)
def publish_about_page(db: Session = Depends(get_db)):
    about = db.query(AboutPage).first()
    if not about:
        about = AboutPage()
        db.add(about)
        db.commit()
        db.refresh(about)
    
    db.query(AboutPage).filter(AboutPage.id == about.id).update({
        "last_published_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    })
    db.commit()
    db.refresh(about)
    return about


@router.get("/faq/categories", response_model=List[FAQCategoryResponse])
def get_faq_categories(db: Session = Depends(get_db)):
    return db.query(FAQCategory).order_by(FAQCategory.sort_order).all()


@router.post("/faq/categories", response_model=FAQCategoryResponse)
def create_faq_category(
    category: FAQCategoryCreate,
    db: Session = Depends(get_db)
):
    db_category = FAQCategory(**category.model_dump())
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category


@router.put("/faq/categories/{category_id}", response_model=FAQCategoryResponse)
def update_faq_category(
    category_id: int,
    category_update: FAQCategoryUpdate,
    db: Session = Depends(get_db)
):
    db_category = db.query(FAQCategory).filter(FAQCategory.id == category_id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    update_data = category_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_category, field, value)
    
    db.commit()
    db.refresh(db_category)
    return db_category


@router.delete("/faq/categories/{category_id}")
def delete_faq_category(category_id: int, db: Session = Depends(get_db)):
    db_category = db.query(FAQCategory).filter(FAQCategory.id == category_id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    db.delete(db_category)
    db.commit()
    return {"message": "Category deleted"}


@router.get("/faqs", response_model=List[FAQResponse])
def get_faqs(db: Session = Depends(get_db)):
    return db.query(FAQ).filter(FAQ.is_published == True).order_by(FAQ.sort_order).all()


@router.get("/faqs/all", response_model=List[FAQResponse])
def get_all_faqs(db: Session = Depends(get_db)):
    return db.query(FAQ).order_by(FAQ.sort_order).all()


@router.post("/faqs", response_model=FAQResponse)
def create_faq(faq: FAQCreate, db: Session = Depends(get_db)):
    db_faq = FAQ(**faq.model_dump())
    db.add(db_faq)
    db.commit()
    db.refresh(db_faq)
    return db_faq


@router.put("/faqs/{faq_id}", response_model=FAQResponse)
def update_faq(
    faq_id: int,
    faq_update: FAQUpdate,
    db: Session = Depends(get_db)
):
    db_faq = db.query(FAQ).filter(FAQ.id == faq_id).first()
    if not db_faq:
        raise HTTPException(status_code=404, detail="FAQ not found")
    
    update_data = faq_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_faq, field, value)
    
    db.commit()
    db.refresh(db_faq)
    return db_faq


@router.delete("/faqs/{faq_id}")
def delete_faq(faq_id: int, db: Session = Depends(get_db)):
    db_faq = db.query(FAQ).filter(FAQ.id == faq_id).first()
    if not db_faq:
        raise HTTPException(status_code=404, detail="FAQ not found")
    
    db.delete(db_faq)
    db.commit()
    return {"message": "FAQ deleted"}


@router.post("/faqs/reorder")
def reorder_faqs(
    faq_orders: List[dict],
    db: Session = Depends(get_db)
):
    for item in faq_orders:
        db_faq = db.query(FAQ).filter(FAQ.id == item["id"]).first()
        if db_faq:
            db_faq.sort_order = item["sort_order"]
    
    db.commit()
    return {"message": "FAQs reordered"}
