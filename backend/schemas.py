from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import date, datetime


# Auth
class SignUpRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class AuthResponse(BaseModel):
    token: str
    user: "UserResponse"


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    email_verified: bool
    subscription_tier: str
    created_at: datetime

    class Config:
        from_attributes = True


# Properties
class PropertyCreate(BaseModel):
    name: str
    address_line1: Optional[str] = None
    address_city: Optional[str] = None
    address_state: Optional[str] = None
    address_zip: Optional[str] = None
    property_type: str = "entire_home"
    purchase_price_cents: int = 0
    land_value_cents: int = 0
    placed_in_service_date: Optional[date] = None


class PropertyUpdate(BaseModel):
    name: Optional[str] = None
    address_line1: Optional[str] = None
    address_city: Optional[str] = None
    address_state: Optional[str] = None
    address_zip: Optional[str] = None
    property_type: Optional[str] = None
    purchase_price_cents: Optional[int] = None
    land_value_cents: Optional[int] = None
    placed_in_service_date: Optional[date] = None
    sold_date: Optional[date] = None
    sold_price_cents: Optional[int] = None


class PropertyResponse(BaseModel):
    id: str
    user_id: str
    name: str
    address_line1: Optional[str] = None
    address_city: Optional[str] = None
    address_state: Optional[str] = None
    address_zip: Optional[str] = None
    property_type: str
    status: str
    purchase_price_cents: int
    land_value_cents: int
    placed_in_service_date: Optional[date] = None
    sold_date: Optional[date] = None
    sold_price_cents: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Transactions
class TransactionCreate(BaseModel):
    property_id: str
    type: str
    amount_cents: int
    date: date
    description: Optional[str] = None
    platform: str = "manual"
    booking_ref: Optional[str] = None
    schedule_e_category: str = "uncategorized"
    is_refund: bool = False
    notes: Optional[str] = None


class TransactionUpdate(BaseModel):
    type: Optional[str] = None
    amount_cents: Optional[int] = None
    date: Optional[date] = None
    description: Optional[str] = None
    platform: Optional[str] = None
    schedule_e_category: Optional[str] = None
    is_refund: Optional[bool] = None
    notes: Optional[str] = None


class TransactionResponse(BaseModel):
    id: str
    user_id: str
    property_id: str
    type: str
    amount_cents: int
    original_currency: str
    original_amount_cents: Optional[int] = None
    date: date
    description: Optional[str] = None
    platform: str
    booking_ref: Optional[str] = None
    schedule_e_category: str
    categorization_source: str
    parent_transaction_id: Optional[str] = None
    is_refund: bool
    receipt_image_url: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Dashboard
class DashboardSummary(BaseModel):
    total_income_cents: int
    total_expenses_cents: int
    net_income_cents: int
    occupancy_rate: float
    nights_rented: int
    property_count: int
    tax_savings_estimate_cents: int


# Reports
class TaxSummaryReport(BaseModel):
    property_id: str
    property_name: str
    tax_year: int
    income_by_category: dict
    expenses_by_category: dict
    total_income_cents: int
    total_expenses_cents: int
    net_income_cents: int
    depreciation_cents: int
    fourteen_day_rule: Optional[dict] = None
    disclaimer: str = "This report is a bookkeeping estimate. Review with your CPA before filing."


# Personal Use
class PersonalUseUpdate(BaseModel):
    days: int


class PersonalUseResponse(BaseModel):
    property_id: str
    tax_year: int
    total_days: int
    monthly_breakdown: list


# 14-Day Rule
class FourteenDayRuleResponse(BaseModel):
    property_id: str
    tax_year: int
    nights_rented: int
    personal_use_days: int
    is_tax_exempt: bool
    calculation_basis: str


# Depreciation
class DepreciationResponse(BaseModel):
    property_id: str
    tax_year: int
    basis_cents: int
    land_value_cents: int
    depreciable_basis_cents: int
    annual_depreciation_cents: int
    months_in_service: int
    partial_year_depreciation_cents: int
    accumulated_depreciation_cents: int
    remaining_basis_cents: int
