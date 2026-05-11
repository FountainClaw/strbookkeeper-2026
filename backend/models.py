import uuid
from datetime import datetime, date
from sqlalchemy import (
    Column, String, Integer, Boolean, DateTime, Date,
    Float, ForeignKey, Text, JSON, Enum as SAEnum
)
from sqlalchemy.orm import relationship
from database import Base
import enum


def gen_uuid():
    return str(uuid.uuid4())


def utcnow():
    return datetime.utcnow()


class ScheduleECategory(str, enum.Enum):
    rents_received = "rents_received"
    advertising = "advertising"
    auto_travel = "auto_travel"
    cleaning_maintenance = "cleaning_maintenance"
    commissions = "commissions"
    insurance = "insurance"
    legal_professional = "legal_professional"
    management_fees = "management_fees"
    mortgage_interest = "mortgage_interest"
    other_interest = "other_interest"
    repairs = "repairs"
    supplies = "supplies"
    property_taxes = "property_taxes"
    utilities = "utilities"
    depreciation = "depreciation"
    other_expense = "other_expense"
    uncategorized = "uncategorized"


class SubscriptionTier(str, enum.Enum):
    trial = "trial"
    basic = "basic"
    plus = "plus"
    pro = "pro"


class PropertyType(str, enum.Enum):
    entire_home = "entire_home"
    room = "room"
    shared = "shared"


class TransactionType(str, enum.Enum):
    income = "income"
    expense = "expense"


class PlatformType(str, enum.Enum):
    airbnb = "airbnb"
    vrbo = "vrbo"
    direct = "direct"
    manual = "manual"


class PropertyStatus(str, enum.Enum):
    active = "active"
    archived = "archived"


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=gen_uuid)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    google_id = Column(String, nullable=True)
    name = Column(String, nullable=False)
    email_verified = Column(Boolean, default=False)
    subscription_tier = Column(String, default=SubscriptionTier.trial.value)
    trial_ends_at = Column(DateTime, nullable=True)
    subscription_renews_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    properties = relationship("Property", back_populates="user", cascade="all, delete-orphan")
    transactions = relationship("Transaction", back_populates="user", cascade="all, delete-orphan")


class Property(Base):
    __tablename__ = "properties"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    address_line1 = Column(String, nullable=True)
    address_city = Column(String, nullable=True)
    address_state = Column(String, nullable=True)
    address_zip = Column(String, nullable=True)
    property_type = Column(String, default=PropertyType.entire_home.value)
    status = Column(String, default=PropertyStatus.active.value)
    purchase_price_cents = Column(Integer, default=0)
    land_value_cents = Column(Integer, default=0)
    placed_in_service_date = Column(Date, nullable=True)
    sold_date = Column(Date, nullable=True)
    sold_price_cents = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    user = relationship("User", back_populates="properties")
    transactions = relationship("Transaction", back_populates="property", cascade="all, delete-orphan")
    personal_use_days = relationship("PersonalUseDay", back_populates="property", cascade="all, delete-orphan")
    capital_improvements = relationship("CapitalImprovement", back_populates="property", cascade="all, delete-orphan")


class CapitalImprovement(Base):
    __tablename__ = "capital_improvements"

    id = Column(String, primary_key=True, default=gen_uuid)
    property_id = Column(String, ForeignKey("properties.id"), nullable=False)
    description = Column(String, nullable=False)
    cost_cents = Column(Integer, default=0)
    placed_in_service_date = Column(Date, nullable=True)
    depreciation_life_years = Column(Integer, default=27)
    created_at = Column(DateTime, default=utcnow)

    property = relationship("Property", back_populates="capital_improvements")


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    property_id = Column(String, ForeignKey("properties.id"), nullable=False)
    type = Column(String, nullable=False)
    amount_cents = Column(Integer, nullable=False)
    original_currency = Column(String, default="USD")
    original_amount_cents = Column(Integer, nullable=True)
    date = Column(Date, nullable=False)
    description = Column(String, nullable=True)
    platform = Column(String, default=PlatformType.manual.value)
    booking_ref = Column(String, nullable=True)
    schedule_e_category = Column(String, default=ScheduleECategory.uncategorized.value)
    categorization_source = Column(String, default="manual")
    parent_transaction_id = Column(String, nullable=True)
    is_refund = Column(Boolean, default=False)
    receipt_image_url = Column(String, nullable=True)
    notes = Column(String, nullable=True)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    user = relationship("User", back_populates="transactions")
    property = relationship("Property", back_populates="transactions")


class PersonalUseDay(Base):
    __tablename__ = "personal_use_days"

    id = Column(String, primary_key=True, default=gen_uuid)
    property_id = Column(String, ForeignKey("properties.id"), nullable=False)
    tax_year = Column(Integer, nullable=False)
    month = Column(Integer, nullable=False)
    days = Column(Integer, default=0)
    notes = Column(String, nullable=True)

    property = relationship("Property", back_populates="personal_use_days")


class ImportHistory(Base):
    __tablename__ = "import_history"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    property_id = Column(String, ForeignKey("properties.id"), nullable=False)
    platform = Column(String, nullable=False)
    filename = Column(String, nullable=True)
    rows_imported = Column(Integer, default=0)
    rows_skipped = Column(Integer, default=0)
    column_mapping = Column(JSON, nullable=True)
    imported_at = Column(DateTime, default=utcnow)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    action = Column(String, nullable=False)
    entity_type = Column(String, nullable=True)
    entity_id = Column(String, nullable=True)
    changes = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=utcnow)
