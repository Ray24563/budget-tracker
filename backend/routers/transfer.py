from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List
from datetime import datetime
import pytz
from database import get_db
from models import Transfer
from schemas import TransferCreate, TransferResponse
from balance import get_savings_balance_cents, to_cents

PHT = pytz.timezone("Asia/Manila")

router = APIRouter()

@router.post("/transfer", response_model=TransferResponse)
def transfer_money(request: TransferCreate, db: Session = Depends(get_db)):

    # Validate — from and to savings must be different
    if request.from_savings == request.to_savings:
        raise HTTPException(
            status_code=400,
            detail="Cannot transfer to the same savings."
        )

    # Balance of the source savings in whole cents
    balance_cents = get_savings_balance_cents(db, request.from_savings)

    # Check if balance is sufficient
    if to_cents(request.amount) > balance_cents:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient balance. Current balance for {request.from_savings} is ₱{balance_cents / 100:,.2f}"
        )

    # Record the transfer
    new_transfer = Transfer(
        date=request.date,
        time=datetime.now(PHT).time(),
        from_savings=request.from_savings,
        to_savings=request.to_savings,
        amount=round(request.amount, 2),
        description=request.description
    )

    db.add(new_transfer)
    db.commit()
    db.refresh(new_transfer)

    return new_transfer

@router.get("/transfer", response_model=List[TransferResponse])
def get_all_transfers(db: Session = Depends(get_db)):

    transfers = db.query(Transfer)\
                  .order_by(desc(Transfer.date))\
                  .all()

    return transfers

@router.delete("/transfer/{transfer_id}")
def delete_transfer(transfer_id: int, db: Session = Depends(get_db)):

    transfer = db.query(Transfer)\
                 .filter(Transfer.id == transfer_id)\
                 .first()

    if not transfer:
        raise HTTPException(status_code=404, detail="Transfer not found")

    db.delete(transfer)
    db.commit()

    return { "message": "Transfer deleted successfully" }