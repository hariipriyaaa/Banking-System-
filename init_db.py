"""
Run this script ONCE to create tables and seed demo data.
Usage: python init_db.py
"""
from services.database import engine, SessionLocal
from models.db_models import Base, User, Transaction, UserRole, TransactionCategory
from services.auth_service import hash_password
from ai.ai_service import index_transaction
from datetime import datetime, timedelta
import random


def seed():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    if db.query(User).filter(User.email == "admin@bank.com").first():
        print("Database already seeded. Skipping.")
        db.close()
        return

    print("Creating demo users...")
    admin = User(
        name="Admin User",
        email="admin@bank.com",
        hashed_password=hash_password("admin123"),
        balance=50000.0,
        role=UserRole.admin,
    )
    user1 = User(
        name="Rahul Sharma",
        email="user@bank.com",
        hashed_password=hash_password("user123"),
        balance=25000.0,
    )
    user2 = User(
        name="Priya Patel",
        email="priya@bank.com",
        hashed_password=hash_password("priya123"),
        balance=18000.0,
    )
    db.add_all([admin, user1, user2])
    db.commit()
    db.refresh(user1)
    db.refresh(user2)

    print("Creating sample transactions...")
    sample = [
        (user1.id, user2.id, 450.0,  "Swiggy biryani order",       "food"),
        (user1.id, user2.id, 299.0,  "Zomato pizza delivery",       "food"),
        (user1.id, user2.id, 180.0,  "Uber cab to office",          "travel"),
        (user1.id, user2.id, 1200.0, "Amazon kurta purchase",       "shopping"),
        (user1.id, user2.id, 999.0,  "Netflix monthly subscription", "entertainment"),
        (user2.id, user1.id, 500.0,  "Electricity bill payment",    "bills"),
        (user2.id, user1.id, 350.0,  "Rapido bike ride",            "travel"),
        (user1.id, user2.id, 800.0,  "Flipkart shoes order",        "shopping"),
        (user1.id, user2.id, 120.0,  "Restaurant dinner with team", "food"),
        (user2.id, user1.id, 2000.0, "College fees payment",        "education"),
        (user1.id, user2.id, 59.0,   "Spotify premium subscription","entertainment"),
        (user1.id, user2.id, 350.0,  "Gym monthly membership",      "health"),
        (user1.id, user2.id, 89.0,   "Dominos pizza order",         "food"),
        (user2.id, user1.id, 799.0,  "JioFiber internet bill",      "bills"),
        (user1.id, user2.id, 250.0,  "Ola cab airport drop",        "travel"),
        (user1.id, user2.id, 1500.0, "Myntra fashion sale order",   "shopping"),
    ]

    now = datetime.utcnow()
    for sender_id, receiver_id, amount, desc, cat in sample:
        days_ago = random.randint(0, 45)
        tx = Transaction(
            sender_id=sender_id,
            receiver_id=receiver_id,
            amount=amount,
            description=desc,
            category=cat,
            timestamp=now - timedelta(days=days_ago),
        )
        db.add(tx)
        db.flush()

        try:
            index_transaction(tx.id, desc, cat, sender_id)
            index_transaction(tx.id, desc, cat, receiver_id)
        except Exception as e:
            print(f"  ChromaDB warning for tx {tx.id}: {e}")

    db.commit()
    db.close()

    print("\n========================================")
    print("  Database seeded successfully!")
    print("========================================")
    print("  Admin : admin@bank.com / admin123")
    print("  User 1: user@bank.com  / user123")
    print("  User 2: priya@bank.com / priya123")
    print("========================================\n")


if __name__ == "__main__":
    seed()
