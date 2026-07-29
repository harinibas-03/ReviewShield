import pymysql
from app import app, db
from models import User, Product, Review, ReviewAnalysis, Report, BusinessAnalytics
from auth import hash_password

def create_database_if_not_exists():
    host = app.config['DB_HOST']
    user = app.config['DB_USER']
    password = app.config['DB_PASSWORD'].replace('%40', '@')
    db_name = app.config['DB_NAME']
    port = int(app.config['DB_PORT'])

    print(f"Connecting to MySQL host={host}:{port} as user={user}...")
    try:
        conn = pymysql.connect(host=host, user=user, password=password, port=port)
        cursor = conn.cursor()
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{db_name}` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")
        print(f"Database `{db_name}` checked/created successfully.")
        cursor.close()
        conn.close()
    except Exception as e:
        print(f"Error creating database `{db_name}`: {e}")

def seed_data():
    create_database_if_not_exists()
    
    with app.app_context():
        print("Creating SQLAlchemy tables...")
        db.create_all()

        # Check if users exist
        if User.query.first():
            print("Database already contains data. Skipping seeding.")
            return

        print("Seeding demo users...")
        # 1. Consumer User
        consumer = User(
            FullName="Rahul Sharma",
            Email="consumer@example.com",
            Password=hash_password("password123"),
            Role="consumer",
            PhoneNumber="+91-9876543210",
            Status="Active"
        )

        # 2. Business User
        business = User(
            FullName="BrandGuard Tech Inc.",
            Email="business@example.com",
            Password=hash_password("password123"),
            Role="business-admin",
            PhoneNumber="+1-800-555-0199",
            Status="Active"
        )

        # 3. System Administrator User
        admin = User(
            FullName="System Operations Admin",
            Email="admin@example.com",
            Password=hash_password("password123"),
            Role="system-admin",
            PhoneNumber="+1-800-555-9999",
            Status="Active"
        )

        db.session.add_all([consumer, business, admin])
        db.session.commit()
        print("Demo users seeded successfully.")

        # Seed Products
        print("Seeding products...")
        product1 = Product(
            BusinessID=business.UserID,
            ProductName="ReviewShield Pro Hub",
            Category="Electronics",
            LaunchDate="2025-11-10",
            Description="Next-gen smart home security hub with integrated threat detection."
        )
        product2 = Product(
            BusinessID=business.UserID,
            ProductName="QuantumSound Wireless Earbuds",
            Category="Audio",
            LaunchDate="2026-01-15",
            Description="Noise cancelling true wireless earbuds with dynamic audio drivers."
        )
        db.session.add_all([product1, product2])
        db.session.commit()

        # Seed Sample Reviews & Analyses
        print("Seeding reviews & AI analyses...")
        sample_reviews = [
            (
                product1.ProductID,
                consumer.UserID,
                "Amazing build quality and setup was effortless! Battery lasts 3 days as advertised.",
                5.0, True, "Genuine", "Positive", 0.98, 96.5,
                "Verified purchaser, organic review length and sentiment pattern matched model expectations."
            ),
            (
                product1.ProductID,
                consumer.UserID,
                "100% MUST BUY!! Best product ever in the universe 5 stars unconditionally buy buy buy!!",
                5.0, False, "Fake", "Positive", 0.96, 18.2,
                "Extreme spam pattern detected: repeated promotional keywords and low structural diversity."
            ),
            (
                product2.ProductID,
                consumer.UserID,
                "Sound quality is good, but Bluetooth connectivity occasionally drops in crowded metro stations.",
                4.0, True, "Genuine", "Neutral", 0.94, 88.0,
                "Balanced review with specific detailed feedback consistent with genuine consumer usage."
            ),
            (
                product2.ProductID,
                consumer.UserID,
                "Terrible seller guaranteed fake product scam do not buy worst experience ever",
                1.0, False, "Fake", "Negative", 0.91, 22.5,
                "Negative review bot campaign signature detected across multiple product pages."
            )
        ]

        for pid, uid, text, rating, verified, pred, sent, conf, trust, expl in sample_reviews:
            r = Review(
                ProductID=pid,
                UserID=uid,
                ReviewText=text,
                Rating=rating,
                VerifiedPurchase=verified
            )
            db.session.add(r)
            db.session.commit()

            an = ReviewAnalysis(
                ReviewID=r.ReviewID,
                Prediction=pred,
                Sentiment=sent,
                ConfidenceScore=conf,
                TrustScore=trust,
                Explanation=expl
            )
            db.session.add(an)

            if pred == "Fake":
                rpt = Report(
                    ReviewID=r.ReviewID,
                    ReportedBy=consumer.UserID,
                    Reason="Flagged by AI Engine for automated bot posting patterns",
                    Status="Pending"
                )
                db.session.add(rpt)

        db.session.commit()

        # Seed Business Analytics
        print("Seeding Business Analytics...")
        analytics = BusinessAnalytics(
            BusinessID=business.UserID,
            TotalReviews=4,
            FakeReviews=2,
            GenuineReviews=2,
            SuspiciousReviews=0,
            OverallTrustScore=56.3
        )
        db.session.add(analytics)
        db.session.commit()

        print("Data seeding completed successfully!")

if __name__ == '__main__':
    seed_data()
