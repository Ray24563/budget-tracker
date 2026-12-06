from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc, extract
from typing import List
from database import get_db
from models import Income, Transfer
from schemas import IncomeCreate, IncomeResponse
import pytz
from datetime import datetime

PHT = pytz.timezone("Asia/Manila")

router = APIRouter()

# ─── Add Income ──────────────────────────────────────────
@router.post("/income", response_model=IncomeResponse)
def add_income(request: IncomeCreate, db: Session = Depends(get_db)):

    # Create a new Income record from the request data
    new_income = Income(
        date=request.date,
        time=datetime.now(PHT).time(),
        source=request.source,
        savings=request.savings,
        amount=request.amount
    )

    db.add(new_income)      # stage the insert
    db.commit()             # save to SQLite
    db.refresh(new_income)  # refresh to get the auto-assigned id

    return new_income

# ─── Get All Income ───────────────────────────────────────
@router.get("/income", response_model=List[IncomeResponse])
def get_all_income(db: Session = Depends(get_db)):

    # Query all income records
    # sorted by date descending (latest first)
    income = db.query(Income)\
               .order_by(desc(Income.date))\
               .all()

    return income

# ─── Delete Income ────────────────────────────────────────
@router.delete("/income/{income_id}")
def delete_income(income_id: int, db: Session = Depends(get_db)):

    # Find the income record by id
    income = db.query(Income).filter(Income.id == income_id).first()

    # If not found, return 404
    if not income:
        raise HTTPException(status_code=404, detail="Income not found")

    db.delete(income)   # stage the delete
    db.commit()         # save to SQLite

    return { "message": "Income deleted successfully" }

@router.get("/income/presets")
def get_income_presets(db: Session = Depends(get_db)):

    # Get all income records
    income_records = db.query(Income).all()

    # Count frequency of each combination
    frequency = {}
    for record in income_records:
        key = (record.source, record.savings, record.amount)
        frequency[key] = frequency.get(key, 0) + 1

    # Sort by most frequent and take top 5
    sorted_presets = sorted(
        frequency.items(),
        key=lambda x: x[1],
        reverse=True
    )[:5]

    # Format response
    return [
        {
            "source": preset[0][0],
            "savings": preset[0][1],
            "amount": preset[0][2],
            "count": preset[1]
        }
        for preset in sorted_presets
    ]

@router.get("/income/salary")
def get_salary_income(db: Session = Depends(get_db)):
    salary_records = db.query(Income)\
                       .filter(Income.source == "Salary")\
                       .order_by(desc(Income.date))\
                       .all()
    return salary_records

@router.get("/income/monthly/{year}")
def get_monthly_income(year: int, db: Session = Depends(get_db)):

    # All 12 months template — ensures missing months show as 0
    monthly_data = {month: 0 for month in range(1, 13)}

    # Query expenses filtered by year
    income = db.query(Income)\
                 .filter(extract("year", Income.date) == year)\
                 .all()

    # Sum expenses per month
    for income in income:
        month = income.date.month
        monthly_data[month] += income.amount

    # Format into a list recharts can read
    month_names = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ]

    return [
        {
            "month": month_names[month - 1],
            "total": round(monthly_data[month], 2)
        }
        for month in range(1, 13)
    ]

@router.get("/income/interest/{year}")
def get_interest_by_year(year: int, db: Session = Depends(get_db)):

    # Query all income containing "Interest" in source
    # for the specified year
    interest_records = db.query(Income).filter(
        Income.source.ilike("%Interest%"),  # case-insensitive contains
        extract("year", Income.date) == year
    ).all()

    # Group by month and savings
    # Structure: { savings: { month: total } }
    data = {}

    for record in interest_records:
        savings = record.savings
        month = record.date.month

        if savings not in data:
            data[savings] = {m: 0 for m in range(1, 13)}

        data[savings][month] += record.amount

    # Month names
    month_names = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ]

    # Format for frontend
    result = []
    for savings, months in data.items():
        result.append({
            "savings": savings,
            "data": [
                {
                    "month": month_names[m - 1],
                    "total": round(months[m], 2)
                }
                for m in range(1, 13)
            ],
            "total_year": round(sum(months.values()), 2)
        })
    result.sort(key=lambda x: x["total_year"], reverse=True)

    return result

@router.get("/income/salary/total/{year}")
def get_salary_total_by_year(year: int, db: Session = Depends(get_db)):

    salary_records = db.query(Income).filter(
        Income.source == "Salary",
        extract("year", Income.date) == year
    ).all()

    total = round(sum(r.amount for r in salary_records), 2)
    count = len(salary_records)

    return {
        "year": year,
        "total": total,
        "count": count
    }

@router.get("/income/salary/distribution/{year}")
def get_salary_distribution_by_year(year: int, db: Session = Depends(get_db)):

    # Get all transfers OUT from BDO for the given year
    transfers = db.query(Transfer).filter(
        Transfer.from_savings == "BDO",
        extract("year", Transfer.date) == year
    ).all()

    # Group by destination savings
    distribution = {}
    for transfer in transfers:
        destination = transfer.to_savings
        distribution[destination] = round(
            distribution.get(destination, 0) + transfer.amount, 2
        )

    # Sort by total descending
    sorted_distribution = sorted(
        distribution.items(),
        key=lambda x: x[1],
        reverse=True
    )

    # Overall total
    overall_total = round(sum(distribution.values()), 2)

    return {
        "year": year,
        "from_savings": "BDO",
        "overall_total": overall_total,
        "distribution": [
            {
                "savings": item[0],
                "total": item[1]
            }
            for item in sorted_distribution
        ]
    }