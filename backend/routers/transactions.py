from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models import User, Property, Transaction
from schemas import (
    TransactionCreate, TransactionUpdate, TransactionResponse
)
from auth import get_current_user
from datetime import date

router = APIRouter(prefix="/api", tags=["transactions"])


@router.get("/properties/{property_id}/transactions", response_model=list[TransactionResponse])
def list_transactions(
    property_id: str,
    year: int = Query(None),
    category: str = Query(None),
    type: str = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.user_id == current_user.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    q = db.query(Transaction).filter(
        Transaction.property_id == property_id,
        Transaction.user_id == current_user.id,
    )

    if year:
        q = q.filter(func.extract("year", Transaction.date) == year)
    if category:
        q = q.filter(Transaction.schedule_e_category == category)
    if type:
        q = q.filter(Transaction.type == type)

    q = q.order_by(Transaction.date.desc())
    return [TransactionResponse.model_validate(t) for t in q.all()]


@router.post("/properties/{property_id}/transactions", response_model=TransactionResponse, status_code=201)
def create_transaction(
    property_id: str,
    req: TransactionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    prop = db.query(Property).filter(
        Property.id == property_id,
        Property.user_id == current_user.id,
    ).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    txn = Transaction(
        user_id=current_user.id,
        property_id=property_id,
        **{k: v for k, v in req.model_dump().items() if k != "property_id"},
    )
    db.add(txn)
    db.commit()
    db.refresh(txn)
    return TransactionResponse.model_validate(txn)


@router.patch("/transactions/{transaction_id}", response_model=TransactionResponse)
def update_transaction(
    transaction_id: str,
    req: TransactionUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    txn = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.user_id == current_user.id,
    ).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")

    update_data = {k: v for k, v in req.model_dump().items() if v is not None}
    for key, value in update_data.items():
        setattr(txn, key, value)

    db.commit()
    db.refresh(txn)
    return TransactionResponse.model_validate(txn)


@router.delete("/transactions/{transaction_id}")
def delete_transaction(
    transaction_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    txn = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.user_id == current_user.id,
    ).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")

    db.delete(txn)
    db.commit()
    return {"detail": "Transaction deleted"}
