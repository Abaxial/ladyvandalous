import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from app.core.database import engine, Base
from app.models import Category, Product, User
from app.core.security import hash_password
import os


def seed_categories(db: Session) -> dict:
    categories = [
        ("Enchanted Living", "enchanted-living", "Magical items for everyday life"),
        ("Mystical Apparel", "mystical-apparel", "Clothing woven with starlight and dreams"),
        ("Potion Provisions", "potion-provisions", "Elixirs and edibles for the adventurous soul"),
        ("Celestial Decor", "celestial-decor", "Bring the cosmos into your humble abode"),
        ("Whimsical Trinkets", "whimsical-trinkets", "Little joys for your pockets and shelves"),
    ]

    category_map = {}
    for name, slug, description in categories:
        existing = db.query(Category).filter(Category.slug == slug).first()
        if existing:
            category_map[name] = existing
        else:
            category = Category(name=name, slug=slug, description=description)
            db.add(category)
            db.flush()
            category_map[name] = category

    db.commit()
    return category_map


def seed_products(db: Session, categories: dict):
    products = [
        {
            "name": "Sparkle Dust Confetti",
            "slug": "sparkle-dust-confetti",
            "description": "A pinch of this magical confetti turns any moment into a celebration. Made from actual starlight captured during the Perseid meteor shower.",
            "price": 12.99,
            "category": categories["Whimsical Trinkets"],
            "stock_quantity": 150,
            "image_url": "https://images.unsplash.com/photo-1514525253440-b393452e8d26?w=400",
        },
        {
            "name": "Moonbeam Tea Set",
            "slug": "moonbeam-tea-set",
            "description": "Brew tea that glows with the soft light of a harvest moon. Includes teapot and four cups, all handcrafted from moonstone ceramic.",
            "price": 89.99,
            "category": categories["Enchanted Living"],
            "stock_quantity": 25,
            "image_url": "https://images.unsplash.com/photo-1563822249510-04678c78df85?w=400",
        },
        {
            "name": "Cozy Cloud Slippers",
            "slug": "cozy-cloud-slippers",
            "description": "Walk on clouds all day long. These plush slippers are filled with actual cloud condensation (perfectly dry, we promise).",
            "price": 45.00,
            "category": categories["Mystical Apparel"],
            "stock_quantity": 75,
            "image_url": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
        },
        {
            "name": "Organic WiFi Crystals",
            "slug": "organic-wifi-crystals",
            "description": "Enhance your internet connection with these sustainably harvested crystals from the Silicon Valley mines. 100% organic and gluten-free.",
            "price": 24.99,
            "category": categories["Celestial Decor"],
            "stock_quantity": 200,
            "image_url": "https://images.unsplash.com/photo-1615653051968-69c2795260a6?w=400",
        },
        {
            "name": "Mass-Produced Artisan Bread",
            "slug": "mass-produced-artisan-bread",
            "description": "Hand-shaped by master artisans using techniques passed down through exactly three generations. Now available in bulk!",
            "price": 8.50,
            "category": categories["Potion Provisions"],
            "stock_quantity": 50,
            "image_url": "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400",
        },
        {
            "name": "Dragon Scale Scarf",
            "slug": "dragon-scale-scarf",
            "description": "Knit from ethically shed dragon scales. Fire-resistant, surprisingly soft, and makes a sizzling sound when you sneeze.",
            "price": 125.00,
            "category": categories["Mystical Apparel"],
            "stock_quantity": 15,
            "image_url": "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=400",
        },
        {
            "name": "Vampire Proof Mirrors",
            "slug": "vampire-proof-mirrors",
            "description": "Show your reflection to those spooky night visitors. Silver-backed glass with optional LED lighting for late-night snack checks.",
            "price": 299.99,
            "category": categories["Enchanted Living"],
            "stock_quantity": 10,
            "image_url": "https://images.unsplash.com/photo-1618220179428-22790b461013?w=400",
        },
        {
            "name": "Unicorn Hair Extensions",
            "slug": "unicorn-hair-extensions",
            "description": "100% synthetic unicorn mane. Colors that shimmer and change based on your emotional state. Brush not included (they brush themselves).",
            "price": 67.00,
            "category": categories["Mystical Apparel"],
            "stock_quantity": 40,
            "image_url": "https://images.unsplash.com/photo-1634459023921-f399c49e3554?w=400",
        },
        {
            "name": "Invisible Cat Tower",
            "slug": "invisible-cat-tower",
            "description": "The ultimate cat furniture for the discerning feline. Only cats can see it, which makes it even more special. Includes scratching post that doesn't exist.",
            "price": 199.99,
            "category": categories["Celestial Decor"],
            "stock_quantity": 5,
            "image_url": "https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=400",
        },
        {
            "name": "Time-Traveling Hot Sauce",
            "slug": "time-traveling-hot-sauce",
            "description": "One drop and you'll taste this sauce from the future! Warning: May cause slight déjà vu. 50,000 Scoville units and counting.",
            "price": 15.99,
            "category": categories["Potion Provisions"],
            "stock_quantity": 100,
            "image_url": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400",
        },
        {
            "name": "Phoenix Feather Duster",
            "slug": "phoenix-feather-duster",
            "description": "Dust your shelves with flames! This self-cleaning duster is reborn from its ashes after every use. Mildly warm to the touch.",
            "price": 35.00,
            "category": categories["Enchanted Living"],
            "stock_quantity": 60,
            "image_url": "https://images.unsplash.com/photo-1581553690325-78dbf98afbe1?w=400",
        },
        {
            "name": "Fairy Jar Lights",
            "slug": "fairy-jar-lights",
            "description": "Captured actual bioluminescent fairies in a sustainable habitat. They glow softly at night and grant tiny wishes on Tuesdays.",
            "price": 42.00,
            "category": categories["Whimsical Trinkets"],
            "stock_quantity": 80,
            "image_url": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400",
        },
    ]

    for prod_data in products:
        existing = db.query(Product).filter(Product.slug == prod_data["slug"]).first()
        if not existing:
            product = Product(
                name=prod_data["name"],
                slug=prod_data["slug"],
                description=prod_data["description"],
                price=prod_data["price"],
                category_id=prod_data["category"].id,
                stock_quantity=prod_data["stock_quantity"],
                image_url=prod_data["image_url"],
            )
            db.add(product)

    db.commit()


def seed_demo_user(db: Session):
    existing = db.query(User).filter(User.email == "demo@example.com").first()
    if not existing:
        user = User(
            email="demo@example.com",
            hashed_password=hash_password("demodemo"),
            first_name="Demo",
            is_active=True,
        )
        db.add(user)
        db.commit()


def seed_admin_user(db: Session):
    existing = db.query(User).filter(User.email == "admin@ladyvandalous.com").first()
    if not existing:
        user = User(
            email="admin@ladyvandalous.com",
            hashed_password=hash_password("admin123"),
            first_name="Admin",
            is_active=True,
            is_superuser=True,
        )
        db.add(user)
        db.commit()


def main():
    print(f"Database URL: {os.getenv('DATABASE_URL', 'default')}")
    print("Creating database tables...")
    
    # Import all models to ensure they're registered
    from app.models import Category, Product, User
    Base.metadata.create_all(bind=engine)
    
    print("Seeding database...")
    db = Session(engine)
    try:
        print("  Seeding categories...")
        categories = seed_categories(db)
        print("  Seeding products...")
        seed_products(db, categories)
        print("  Seeding demo user...")
        seed_demo_user(db)
        print("  Seeding admin user...")
        seed_admin_user(db)
        print("  Done!")
    finally:
        db.close()


if __name__ == "__main__":
    main()
