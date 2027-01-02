from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc, extract
from datetime import datetime
from typing import List
import pytz

from database import get_db
from models import CashAdjustment
from schemas import (
    CashAdjustmentCreate, CashAdjustmentResponse, CashAdjustmentsResponse,
    CashAdjustmentSummary, CashAdjustmentMonth, CashAdjustmentBySavings
)
from balance import get_savings_balance_cents, to_cents
from routers.summary import SAVINGS_OPTIONS

PHT = pytz.timezone("Asia/Manila")

MONTH_NAMES = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
]

router = APIRouter()


def _has_two_decimals(value: float) -> bool:
    return abs(value * 100 - round(value * 100)) <= 1e-6


# ─── Record A Cash Count ──────────────────────────────────
@router.post("/cash-adjustments", response_model=CashAdjustmentResponse)
def add_cash_adjustment(request: CashAdjustmentCreate, db: Session = Depends(get_db)):

    if request.savings not in SAVINGS_OPTIONS:
        raise HTTPException(status_code=400, detail="Unknown savings.")

    if not (_has_two_decimals(request.counted_amount)
            and _has_two_decimals(request.expected_amount)):
        raise HTTPException(status_code=400, detail="Amounts can have at most 2 decimal places.")

    if request.counted_amount < 0:
        raise HTTPException(status_code=400, detail="Counted cash cannot be negative.")

    # The backend reads the real balance itself
    expected_cents = get_savings_balance_cents(db, request.savings)

    # The balance moved after the modal was opened (another device, another tab)
    if to_cents(request.expected_amount) != expected_cents:
        raise HTTPException(
            status_code=409,
            detail=f"The balance of {request.savings} changed to ₱{expected_cents / 100:,.2f}. Reopen the form and count again."
        )

    counted_cents = to_cents(request.counted_amount)
    difference_cents = counted_cents - expected_cents

    if difference_cents == 0:
        raise HTTPException(
            status_code=400,
            detail="Counted cash matches the system balance. Nothing to adjust."
        )

    now = datetime.now(PHT)

    record = CashAdjustment(
        date=request.date or now.date(),
        time=now.time().replace(microsecond=0),
        savings=request.savings,
        expected_amount=expected_cents / 100,
        counted_amount=counted_cents / 100,
        difference=difference_cents / 100,
        note=(request.note or "").strip() or None
    )

    db.add(record)
    db.commit()
    db.refresh(record)
    return record


# ─── Get All Cash Adjustments (All Years) ─────────────────
@router.get("/cash-adjustments", response_model=List[CashAdjustmentResponse])
def get_all_cash_adjustments(db: Session = Depends(get_db)):

    records = db.query(CashAdjustment)\
                .order_by(desc(CashAdjustment.date), desc(CashAdjustment.id))\
                .all()

    return records


# ─── Monthly Stats & Entries For A Year ───────────────────
@router.get("/cash-adjustments/monthly/{year}", response_model=CashAdjustmentsResponse)
def get_monthly_cash_adjustments(year: int, db: Session = Depends(get_db)):

    records = db.query(CashAdjustment)\
                .filter(extract("year", CashAdjustment.date) == year)\
                .order_by(desc(CashAdjustment.date), desc(CashAdjustment.id))\
                .all()

    # Everything is added up in cents to avoid float drift
    monthly_short = {m: 0 for m in range(1, 13)}
    monthly_over = {m: 0 for m in range(1, 13)}
    by_savings = {}

    for r in records:
        cents = to_cents(r.difference)
        month = r.date.month
        bucket = by_savings.setdefault(r.savings, {"shortage": 0, "overage": 0, "count": 0})
        bucket["count"] += 1

        if cents < 0:
            monthly_short[month] += -cents
            bucket["shortage"] += -cents
        else:
            monthly_over[month] += cents
            bucket["overage"] += cents

    total_short = sum(monthly_short.values())
    total_over = sum(monthly_over.values())

    return CashAdjustmentsResponse(
        year=year,
        summary=CashAdjustmentSummary(
            count=len(records),
            total_shortage=total_short / 100,
            total_overage=total_over / 100,
            net=(total_over - total_short) / 100
        ),
        monthly=[
            CashAdjustmentMonth(
                month=MONTH_NAMES[m - 1],
                shortage=monthly_short[m] / 100,
                overage=monthly_over[m] / 100
            )
            for m in range(1, 13)
        ],
        by_savings=sorted(
            [
                CashAdjustmentBySavings(
                    savings=name,
                    shortage=v["shortage"] / 100,
                    overage=v["overage"] / 100,
                    count=v["count"]
                )
                for name, v in by_savings.items()
            ],
            key=lambda x: x.shortage,
            reverse=True
        ),
        entries=[CashAdjustmentResponse.model_validate(r) for r in records]
    )


# ─── Undo ─────────────────────────────────────────────────
@router.delete("/cash-adjustments/{adjustment_id}")
def delete_cash_adjustment(adjustment_id: int, db: Session = Depends(get_db)):

    record = db.query(CashAdjustment)\
               .filter(CashAdjustment.id == adjustment_id)\
               .first()

    if not record:
        raise HTTPException(status_code=404, detail="Adjustment not found")

    difference_cents = to_cents(record.difference)

    # Undoing an overage takes cash out again. Don't allow a negative balance
    if difference_cents > 0:
        balance_cents = get_savings_balance_cents(db, record.savings)
        if balance_cents - difference_cents < 0:
            raise HTTPException(
                status_code=400,
                detail="Can't undo this overage. The cash it added has already been spent."
            )

    db.delete(record)
    db.commit()
    return {"message": "Adjustment deleted successfully"}