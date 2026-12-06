from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import extract
from database import get_db
from models import Income, Expense
from schemas import SummaryResponse, SavingsBalance
from datetime import datetime
from balance import get_savings_balance_cents

router = APIRouter()

# Savings options (keep in sync with savings.js)
SAVINGS_OPTIONS = [
    "Main Wallet",
    "Secondary Wallet",
    "Maya Wallet",
    "Maya Savings",
    "BPI",
    "BDO",
    "MariBank",
    "GoTyme"
]

@router.get("/summary", response_model=SummaryResponse)
def get_summary(db: Session = Depends(get_db)):

    savings_breakdown = []
    overall_total_income = 0
    overall_total_expenses = 0
    overall_balance_cents = 0

    for savings in SAVINGS_OPTIONS:

        # Total income
        income_records = db.query(Income)\
                           .filter(Income.savings == savings)\
                           .all()
        total_income = round(sum(r.amount for r in income_records), 2)

        # Total expenses
        expense_records = db.query(Expense)\
                            .filter(Expense.savings == savings)\
                            .all()
        total_expenses = round(sum(r.amount for r in expense_records), 2)

        # Final balance in whole cents (income - expenses - transfers out + transfers in)
        balance_cents = get_savings_balance_cents(db, savings)

        savings_breakdown.append(SavingsBalance(
            savings=savings,
            total_income=total_income,
            total_expenses=total_expenses,
            balance=balance_cents / 100,
        ))

        overall_total_income += total_income
        overall_total_expenses += total_expenses
        overall_balance_cents += balance_cents

    return SummaryResponse(
        savings_breakdown=savings_breakdown,
        overall_total_income=round(overall_total_income, 2),
        overall_total_expenses=round(overall_total_expenses, 2),
        overall_balance=overall_balance_cents / 100
    )

@router.get("/summary/monthly")
def get_monthly_comparison(db: Session = Depends(get_db)):

    # Get current month and year
    now = datetime.now()
    current_month = now.month
    current_year = now.year

    # Query income for this month
    income_records = db.query(Income).filter(
        extract("year", Income.date) == current_year,
        extract("month", Income.date) == current_month
    ).all()
    total_income = sum(record.amount for record in income_records)

    # Query expenses for this month
    expense_records = db.query(Expense).filter(
        extract("year", Expense.date) == current_year,
        extract("month", Expense.date) == current_month
    ).all()
    total_expenses = sum(record.amount for record in expense_records)

    return {
        "month": now.strftime("%B %Y"),  # e.g. "June 2025"
        "total_income": round(total_income, 2),
        "total_expenses": round(total_expenses, 2),
    }