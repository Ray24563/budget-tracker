from sqlalchemy.orm import Session
from models import Income, Expense, Transfer


def to_cents(amount: float) -> int:
    # Convert to whole cents so there is no floating-point drift
    return round(amount * 100)


def get_savings_balance_cents(db: Session, savings: str) -> int:
    income = sum(to_cents(r.amount) for r in
                 db.query(Income).filter(Income.savings == savings))
    expenses = sum(to_cents(r.amount) for r in
                   db.query(Expense).filter(Expense.savings == savings))
    outgoing = sum(to_cents(r.amount) for r in
                   db.query(Transfer).filter(Transfer.from_savings == savings))
    incoming = sum(to_cents(r.amount) for r in
                   db.query(Transfer).filter(Transfer.to_savings == savings))

    return income - expenses - outgoing + incoming