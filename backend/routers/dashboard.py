from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from database import get_db
from models import User, Property, Transaction, PersonalUseDay, ScheduleECategory
from schemas import (
    DashboardSummary, TaxSummaryReport,
    PersonalUseUpdate, PersonalUseResponse,
    FourteenDayRuleResponse, DepreciationResponse,
)
from auth import get_current_user
from datetime import date

router = APIRouter(prefix="/api", tags=["dashboard"])


@router.get("/dashboard/summary", response_model=DashboardSummary)
def get_dashboard_summary(
    year: int = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    import datetime
    y = year or datetime.date.today().year

    props = db.query(Property).filter(
        Property.user_id == current_user.id,
        Property.status == "active",
    ).all()

    income = 0
    expenses = 0
    booked_nights = 0

    for prop in props:
        # Income
        income_rows = db.query(func.coalesce(func.sum(Transaction.amount_cents), 0)).filter(
            Transaction.property_id == prop.id,
            Transaction.type == "income",
            extract("year", Transaction.date) == y,
        ).scalar()
        income += income_rows

        # Expenses
        expense_rows = db.query(func.coalesce(func.sum(Transaction.amount_cents), 0)).filter(
            Transaction.property_id == prop.id,
            Transaction.type == "expense",
            extract("year", Transaction.date) == y,
        ).scalar()
        expenses += expense_rows

        # Count booked nights (transactions that look like rental income)
        nights = db.query(func.count(Transaction.id)).filter(
            Transaction.property_id == prop.id,
            Transaction.type == "income",
            Transaction.schedule_e_category == ScheduleECategory.rents_received.value,
            extract("year", Transaction.date) == y,
        ).scalar() or 0
        booked_nights += nights

    tax_savings = int(expenses * 0.22)  # approx 22% tax bracket
    total_days = 365
    occupancy = round(booked_nights / max(total_days, 1) * 100, 1)

    return DashboardSummary(
        total_income_cents=income,
        total_expenses_cents=expenses,
        net_income_cents=income - expenses,
        occupancy_rate=occupancy,
        nights_rented=booked_nights,
        property_count=len(props),
        tax_savings_estimate_cents=tax_savings,
    )


# Reports
@router.get("/reports/tax-summary", response_model=TaxSummaryReport)
def get_tax_summary(
    year: int = Query(default=None),
    property_id: str = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    import datetime
    y = year or datetime.date.today().year

    if property_id:
        props = db.query(Property).filter(
            Property.id == property_id,
            Property.user_id == current_user.id,
        ).all()
    else:
        props = db.query(Property).filter(
            Property.user_id == current_user.id,
            Property.status == "active",
        ).all()

    if not props:
        raise HTTPException(status_code=404, detail="No properties found")

    income_by_cat = {}
    expenses_by_cat = {}
    total_income = 0
    total_expenses = 0

    for prop in props:
        txns = db.query(Transaction).filter(
            Transaction.property_id == prop.id,
            extract("year", Transaction.date) == y,
        ).all()

        for txn in txns:
            cat = txn.schedule_e_category
            if txn.type == "income":
                income_by_cat[cat] = income_by_cat.get(cat, 0) + txn.amount_cents
                total_income += txn.amount_cents
            else:
                expenses_by_cat[cat] = expenses_by_cat.get(cat, 0) + txn.amount_cents
                total_expenses += txn.amount_cents

    depr = expenses_by_cat.get("depreciation", 0)
    prop_name = props[0].name if len(props) == 1 else f"{len(props)} properties"

    return TaxSummaryReport(
        property_id=property_id or "all",
        property_name=prop_name,
        tax_year=y,
        income_by_category=income_by_cat,
        expenses_by_category=expenses_by_cat,
        total_income_cents=total_income,
        total_expenses_cents=total_expenses,
        net_income_cents=total_income - total_expenses,
        depreciation_cents=depr,
    )


# Personal Use Days
@router.get("/properties/{property_id}/personal-use", response_model=PersonalUseResponse)
def get_personal_use(
    property_id: str,
    year: int = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    import datetime
    y = year or datetime.date.today().year

    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.user_id == current_user.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    entries = db.query(PersonalUseDay).filter(
        PersonalUseDay.property_id == property_id,
        PersonalUseDay.tax_year == y,
    ).all()

    monthly = {str(m): 0 for m in range(1, 13)}
    total = 0
    for e in entries:
        monthly[str(e.month)] = e.days
        total += e.days

    return PersonalUseResponse(
        property_id=property_id,
        tax_year=y,
        total_days=total,
        monthly_breakdown=[{"month": int(k), "days": v} for k, v in monthly.items()],
    )


@router.put("/properties/{property_id}/personal-use", response_model=PersonalUseResponse)
def update_personal_use(
    property_id: str,
    month: int = Query(..., ge=1, le=12),
    year: int = Query(default=None),
    req: PersonalUseUpdate = ...,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    import datetime
    y = year or datetime.date.today().year

    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.user_id == current_user.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    entry = db.query(PersonalUseDay).filter(
        PersonalUseDay.property_id == property_id,
        PersonalUseDay.tax_year == y,
        PersonalUseDay.month == month,
    ).first()

    if entry:
        entry.days = req.days
    else:
        entry = PersonalUseDay(
            property_id=property_id,
            tax_year=y,
            month=month,
            days=req.days,
        )
        db.add(entry)

    db.commit()
    return get_personal_use(property_id, y, current_user, db)


# 14-Day Rule
@router.get("/properties/{property_id}/fourteen-day-rule", response_model=FourteenDayRuleResponse)
def get_fourteen_day_rule(
    property_id: str,
    year: int = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    import datetime
    y = year or datetime.date.today().year

    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.user_id == current_user.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    # Count nights rented (transactions with rents_received)
    nights_rented = db.query(func.count(Transaction.id)).filter(
        Transaction.property_id == property_id,
        Transaction.type == "income",
        Transaction.schedule_e_category == ScheduleECategory.rents_received.value,
        extract("year", Transaction.date) == y,
    ).scalar() or 0

    # Count personal use days
    personal_use_days = db.query(func.coalesce(func.sum(PersonalUseDay.days), 0)).filter(
        PersonalUseDay.property_id == property_id,
        PersonalUseDay.tax_year == y,
    ).scalar() or 0

    # 14-day rule: tax-free if rented <= 14 days OR
    # (rented > 14 days but personal use > 14 days or >10% of rental days)
    if nights_rented <= 14:
        is_tax_exempt = True
        basis = f"{nights_rented} rental nights ≤ 14. Income qualifies for Section 280A(g) exclusion."
    elif personal_use_days > 14 or (nights_rented > 0 and personal_use_days > nights_rented * 0.1):
        is_tax_exempt = True
        basis = f"{nights_rented} rental nights with {personal_use_days} personal-use days exceeds 14 personal days or 10% of rental days. Income qualifies."
    else:
        is_tax_exempt = False
        basis = f"{nights_rented} rental nights > 14. Personal use ({personal_use_days} days) does not exceed limits. Income is taxable. Report on Schedule E."

    return FourteenDayRuleResponse(
        property_id=property_id,
        tax_year=y,
        nights_rented=nights_rented,
        personal_use_days=personal_use_days,
        is_tax_exempt=is_tax_exempt,
        calculation_basis=basis,
    )


# Depreciation
@router.get("/properties/{property_id}/depreciation", response_model=DepreciationResponse)
def get_depreciation(
    property_id: str,
    year: int = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    import datetime
    y = year or datetime.date.today().year

    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.user_id == current_user.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    basis = prop.purchase_price_cents
    land = prop.land_value_cents
    depreciable = max(basis - land, 0)

    # 27.5 year straight line
    annual_depr = int(depreciable / 27.5)

    # Mid-month convention for first year
    months_in_service = 12
    if prop.placed_in_service_date and prop.placed_in_service_date.year == y:
        placed_month = prop.placed_in_service_date.month
        months_in_service = 12 - (placed_month - 1) + 0.5  # mid-month convention
        months_in_service = int(months_in_service)
        partial = int(annual_depr * months_in_service / 12)
    elif prop.placed_in_service_date and prop.placed_in_service_date.year > y:
        partial = 0
        months_in_service = 0
    else:
        partial = annual_depr

    # Calculate accumulated depreciation (for full years since placed in service)
    years_owned = 0
    if prop.placed_in_service_date:
        years_owned = y - prop.placed_in_service_date.year
        if years_owned < 0:
            years_owned = 0

    if years_owned == 0:
        accum = partial
    else:
        # Full years + first partial year
        accum = partial + (annual_depr * max(years_owned - 1, 0))

    remaining = max(depreciable - accum, 0)

    return DepreciationResponse(
        property_id=property_id,
        tax_year=y,
        basis_cents=basis,
        land_value_cents=land,
        depreciable_basis_cents=depreciable,
        annual_depreciation_cents=annual_depr,
        months_in_service=months_in_service,
        partial_year_depreciation_cents=partial,
        accumulated_depreciation_cents=accum,
        remaining_basis_cents=remaining,
    )
