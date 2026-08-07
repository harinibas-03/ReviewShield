from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'User'
    
    UserID = db.Column(db.Integer, primary_key=True, autoincrement=True)
    FullName = db.Column(db.String(100), nullable=False)
    Email = db.Column(db.String(120), unique=True, nullable=False)
    Password = db.Column(db.String(255), nullable=False) # Hashed password
    Role = db.Column(db.String(50), nullable=False) # 'consumer', 'business-admin', 'system-admin'
    PhoneNumber = db.Column(db.String(20), nullable=True)
    Status = db.Column(db.String(20), default='Active') # 'Active', 'Suspended', 'Pending'

    def to_dict(self):
        return {
            'UserID': self.UserID,
            'FullName': self.FullName,
            'Email': self.Email,
            'Role': self.Role,
            'PhoneNumber': self.PhoneNumber,
            'Status': self.Status
        }

class Product(db.Model):
    __tablename__ = 'Product'
    
    ProductID = db.Column(db.Integer, primary_key=True, autoincrement=True)
    BusinessID = db.Column(db.Integer, db.ForeignKey('User.UserID'), nullable=False)
    ProductName = db.Column(db.String(150), nullable=False)
    Category = db.Column(db.String(100), nullable=False)
    LaunchDate = db.Column(db.String(50), nullable=True)
    Description = db.Column(db.Text, nullable=True)

    business = db.relationship('User', backref=db.backref('products', lazy=True))

    def to_dict(self):
        return {
            'ProductID': self.ProductID,
            'BusinessID': self.BusinessID,
            'ProductName': self.ProductName,
            'Category': self.Category,
            'LaunchDate': self.LaunchDate,
            'Description': self.Description,
            'BusinessName': self.business.FullName if self.business else None
        }

class Review(db.Model):
    __tablename__ = 'Review'
    
    ReviewID = db.Column(db.Integer, primary_key=True, autoincrement=True)
    ProductID = db.Column(db.Integer, db.ForeignKey('Product.ProductID'), nullable=False)
    UserID = db.Column(db.Integer, db.ForeignKey('User.UserID'), nullable=False)
    ReviewText = db.Column(db.Text, nullable=False)
    Rating = db.Column(db.Float, nullable=False, default=5.0)
    ReviewDate = db.Column(db.DateTime, default=datetime.utcnow)
    VerifiedPurchase = db.Column(db.Boolean, default=True)

    product = db.relationship('Product', backref=db.backref('reviews', lazy=True))
    user = db.relationship('User', backref=db.backref('reviews', lazy=True))
    analyses = db.relationship('ReviewAnalysis', backref='review', lazy=True, cascade="all, delete-orphan")
    reports = db.relationship('Report', backref='review', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        analysis = self.analyses[0].to_dict() if self.analyses else None
        return {
            'ReviewID': self.ReviewID,
            'ProductID': self.ProductID,
            'UserID': self.UserID,
            'ReviewText': self.ReviewText,
            'Rating': self.Rating,
            'ReviewDate': self.ReviewDate.isoformat() if self.ReviewDate else None,
            'VerifiedPurchase': self.VerifiedPurchase,
            'ProductName': self.product.ProductName if self.product else 'General Product',
            'UserName': self.user.FullName if self.user else 'Anonymous',
            'Analysis': analysis
        }

class ReviewAnalysis(db.Model):
    __tablename__ = 'ReviewAnalysis'
    
    AnalysisID = db.Column(db.Integer, primary_key=True, autoincrement=True)
    ReviewID = db.Column(db.Integer, db.ForeignKey('Review.ReviewID'), nullable=False)
    Prediction = db.Column(db.String(50), nullable=False) # 'Genuine' | 'Fake' | 'Suspicious'
    Sentiment = db.Column(db.String(50), nullable=False) # 'Positive' | 'Neutral' | 'Negative'
    ConfidenceScore = db.Column(db.Float, nullable=False, default=0.95)
    TrustScore = db.Column(db.Float, nullable=False, default=85.0)
    Explanation = db.Column(db.Text, nullable=True)
    ProcessedDate = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'AnalysisID': self.AnalysisID,
            'ReviewID': self.ReviewID,
            'Prediction': self.Prediction,
            'Sentiment': self.Sentiment,
            'ConfidenceScore': self.ConfidenceScore,
            'TrustScore': self.TrustScore,
            'Explanation': self.Explanation,
            'ProcessedDate': self.ProcessedDate.isoformat() if self.ProcessedDate else None
        }

class Report(db.Model):
    __tablename__ = 'Report'
    
    ReportID = db.Column(db.Integer, primary_key=True, autoincrement=True)
    ReviewID = db.Column(db.Integer, db.ForeignKey('Review.ReviewID'), nullable=False)
    ReportedBy = db.Column(db.Integer, db.ForeignKey('User.UserID'), nullable=False)
    Reason = db.Column(db.Text, nullable=False)
    Status = db.Column(db.String(50), default='Pending') # 'Pending', 'Resolved', 'Dismissed'
    CreatedDate = db.Column(db.DateTime, default=datetime.utcnow)

    reporter = db.relationship('User', backref=db.backref('reports', lazy=True))

    def to_dict(self):
        return {
            'ReportID': self.ReportID,
            'ReviewID': self.ReviewID,
            'ReportedBy': self.ReportedBy,
            'ReporterName': self.reporter.FullName if self.reporter else None,
            'Reason': self.Reason,
            'Status': self.Status,
            'CreatedDate': self.CreatedDate.isoformat() if self.CreatedDate else None
        }

class BusinessAnalytics(db.Model):
    __tablename__ = 'BusinessAnalytics'
    
    AnalyticsID = db.Column(db.Integer, primary_key=True, autoincrement=True)
    BusinessID = db.Column(db.Integer, db.ForeignKey('User.UserID'), nullable=False)
    TotalReviews = db.Column(db.Integer, default=0)
    FakeReviews = db.Column(db.Integer, default=0)
    GenuineReviews = db.Column(db.Integer, default=0)
    SuspiciousReviews = db.Column(db.Integer, default=0)
    OverallTrustScore = db.Column(db.Float, default=100.0)

    business = db.relationship('User', backref=db.backref('analytics', lazy=True))

    def to_dict(self):
        return {
            'AnalyticsID': self.AnalyticsID,
            'BusinessID': self.BusinessID,
            'BusinessName': self.business.FullName if self.business else None,
            'TotalReviews': self.TotalReviews,
            'FakeReviews': self.FakeReviews,
            'GenuineReviews': self.GenuineReviews,
            'SuspiciousReviews': self.SuspiciousReviews,
            'OverallTrustScore': self.OverallTrustScore
        }

class BusinessBulkUpload(db.Model):
    __tablename__ = 'BusinessBulkUpload'
    
    UploadID = db.Column(db.Integer, primary_key=True, autoincrement=True)
    BusinessID = db.Column(db.Integer, db.ForeignKey('User.UserID'), nullable=False)
    FileName = db.Column(db.String(255), nullable=False)
    UploadDate = db.Column(db.DateTime, default=datetime.utcnow)
    
    TotalReviews = db.Column(db.Integer, default=0)
    GenuineCount = db.Column(db.Integer, default=0)
    FakeCount = db.Column(db.Integer, default=0)
    SuspiciousCount = db.Column(db.Integer, default=0)
    
    AvgHealthScore = db.Column(db.Float, default=0.0)
    AvgCompetitorRisk = db.Column(db.Float, default=0.0)
    AvgSpamRisk = db.Column(db.Float, default=0.0)
    AvgDuplicateRisk = db.Column(db.Float, default=0.0)

    business = db.relationship('User', backref=db.backref('bulk_uploads', lazy=True))

    def to_dict(self):
        return {
            'UploadID': self.UploadID,
            'BusinessID': self.BusinessID,
            'FileName': self.FileName,
            'UploadDate': self.UploadDate.isoformat() if self.UploadDate else None,
            'TotalReviews': self.TotalReviews,
            'GenuineCount': self.GenuineCount,
            'FakeCount': self.FakeCount,
            'SuspiciousCount': self.SuspiciousCount,
            'AvgHealthScore': self.AvgHealthScore,
            'AvgCompetitorRisk': self.AvgCompetitorRisk,
            'AvgSpamRisk': self.AvgSpamRisk,
            'AvgDuplicateRisk': self.AvgDuplicateRisk
        }

class BusinessBulkUploadRow(db.Model):
    __tablename__ = 'BusinessBulkUploadRow'
    
    RowID = db.Column(db.Integer, primary_key=True, autoincrement=True)
    UploadID = db.Column(db.Integer, db.ForeignKey('BusinessBulkUpload.UploadID'), nullable=False)
    ReviewText = db.Column(db.Text, nullable=True)
    Rating = db.Column(db.Float, nullable=True)
    Category = db.Column(db.String(100), nullable=True)
    Sentiment = db.Column(db.String(50), nullable=True)
    Prediction = db.Column(db.String(50), nullable=True)
    Confidence = db.Column(db.Float, nullable=True)
    HealthScore = db.Column(db.Float, nullable=True)
    CompetitorRisk = db.Column(db.Float, nullable=True)
    SpamRisk = db.Column(db.Float, nullable=True)
    DuplicateRisk = db.Column(db.Float, nullable=True)

    upload = db.relationship('BusinessBulkUpload', backref=db.backref('rows', lazy=True, cascade="all, delete-orphan"))

    def to_dict(self):
        return {
            'RowID': self.RowID,
            'UploadID': self.UploadID,
            'ReviewText': self.ReviewText,
            'Rating': self.Rating,
            'Category': self.Category,
            'Sentiment': self.Sentiment,
            'Prediction': self.Prediction,
            'Confidence': self.Confidence,
            'HealthScore': self.HealthScore,
            'CompetitorRisk': self.CompetitorRisk,
            'SpamRisk': self.SpamRisk,
            'DuplicateRisk': self.DuplicateRisk
        }

