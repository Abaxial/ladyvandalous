from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class HeroContentBase(BaseModel):
    headline: str = ""
    subheadline: str = ""
    cta_text: str = "Shop Now"
    cta_link: str = "/products"
    background_image: Optional[str] = None
    is_active: bool = True
    scheduled_publish_at: Optional[datetime] = None


class HeroContentCreate(HeroContentBase):
    pass


class HeroContentUpdate(BaseModel):
    headline: Optional[str] = None
    subheadline: Optional[str] = None
    cta_text: Optional[str] = None
    cta_link: Optional[str] = None
    background_image: Optional[str] = None
    is_active: Optional[bool] = None
    scheduled_publish_at: Optional[datetime] = None


class HeroContentResponse(HeroContentBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class AboutPageBase(BaseModel):
    content: str = ""


class AboutPageUpdate(BaseModel):
    content: Optional[str] = None


class AboutPageResponse(BaseModel):
    id: int
    content: str
    last_published_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class FAQCategoryBase(BaseModel):
    name: str
    sort_order: int = 0


class FAQCategoryCreate(FAQCategoryBase):
    pass


class FAQCategoryUpdate(BaseModel):
    name: Optional[str] = None
    sort_order: Optional[int] = None


class FAQCategoryResponse(FAQCategoryBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class FAQBase(BaseModel):
    question: str
    answer: str
    category_id: Optional[int] = None
    sort_order: int = 0
    is_published: bool = True


class FAQCreate(FAQBase):
    pass


class FAQUpdate(BaseModel):
    question: Optional[str] = None
    answer: Optional[str] = None
    category_id: Optional[int] = None
    sort_order: Optional[int] = None
    is_published: Optional[bool] = None


class FAQResponse(FAQBase):
    id: int
    created_at: datetime
    updated_at: datetime
    category: Optional[FAQCategoryResponse] = None

    class Config:
        from_attributes = True
