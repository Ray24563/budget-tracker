from sqlalchemy import Column, Integer, String, Float, Date, Time
from database import Base

# Credentials table
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    hashed_password = Column(String)

# Income table
class Income(Base):
    __tablename__ = "income"
    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False)
    time = Column(Time, nullable=True)
    source = Column(String, nullable=False)
    savings = Column(String, nullable=False)
    amount = Column(Float, nullable=False)

# Expense table
class Expense(Base):
    __tablename__ = "expenses"
    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False)
    time = Column(Time, nullable=True)
    category = Column(String, nullable=False)
    source = Column(String, nullable=False)
    savings = Column(String, nullable=False)
    amount = Column(Float, nullable=False)

# Money Transfer Table
class Transfer(Base):
    __tablename__ = "transfers"
    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False)
    time = Column(Time, nullable=True)
    from_savings = Column(String, nullable=False)
    to_savings = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    description = Column(String, nullable=True)

# Future Income Table
class FutureIncome(Base):
    __tablename__ = "future_income"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False)
    source = Column(String, nullable=False)
    savings = Column(String, nullable=False)
    amount = Column(Float, nullable=False)

# Future Expenses Table
class FutureExpense(Base):
    __tablename__ = "future_expenses"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False)
    category = Column(String, nullable=False)
    source = Column(String, nullable=False)
    savings = Column(String, nullable=False)
    amount = Column(Float, nullable=False)

class CashAdjustment(Base):
    __tablename__ = "cash_adjustments"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False)
    time = Column(Time, nullable=True)
    savings = Column(String, nullable=False)

    expected_amount = Column(Float, nullable=False)   # system balance at count time
    counted_amount = Column(Float, nullable=False)    # cash you physically counted
    difference = Column(Float, nullable=False)        # counted - expected (negative = shortage)

    note = Column(String, nullable=True)