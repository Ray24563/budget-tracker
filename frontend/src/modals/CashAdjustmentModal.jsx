import { useState, useEffect } from "react";
import { getSummary } from "../api/summary";
import { addCashAdjustment } from "../api/cashAdjustment";
import { SAVINGS_OPTIONS } from "../constants/savings";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUpDown } from "@fortawesome/free-solid-svg-icons";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { formatDateLocal } from "../utils/DateFormatter";

const inputClass =
  "w-full border rounded-lg ps-3 py-2 text-[#e2d9f3] bg-[#0a0818] border-[#2e2460] text-sm";

export default function CashAdjustmentModal({ setAdjustmentModal, onSuccess }) {
  const [date, setDate] = useState(new Date());
  const [balances, setBalances] = useState(null);
  const [savings, setSavings] = useState(SAVINGS_OPTIONS[0]);
  const [deduct, setDeduct] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load the current balance of every savings once
  useEffect(() => {
    const load = async () => {
      try {
        const summary = await getSummary();
        setBalances(
          Object.fromEntries(
            summary.savings_breakdown.map((s) => [s.savings, s.balance])
          )
        );
      } catch (err) {
        setError("Failed to load the current balances.");
      }
    };
    load();
  }, []);

  const expected = balances ? (balances[savings] ?? 0) : null;
  const expectedCents = expected === null ? null : Math.round(expected * 100);

  // Everything below is compared in whole cents to avoid float noise
  const deductNumber = deduct === "" ? null : Number(deduct);
  const isPositive =
    deductNumber !== null && !Number.isNaN(deductNumber) && deductNumber > 0;
  const hasTwoDecimals =
    isPositive && Math.abs(deductNumber * 100 - Math.round(deductNumber * 100)) < 1e-6;
  const deductionCents = hasTwoDecimals ? Math.round(deductNumber * 100) : null;

  const exceedsBalance =
    deductionCents !== null && expectedCents !== null && deductionCents > expectedCents;

  // What the savings will hold after the deduction
  const countedCents =
    deductionCents !== null && expectedCents !== null && !exceedsBalance
      ? expectedCents - deductionCents
      : null;

  const canSubmit = !loading && countedCents !== null;

  const handleSubmit = async () => {
    setError("");

    if (countedCents === null) {
      setError("Enter the amount to be deducted.");
      return;
    }

    setLoading(true);
    try {
      await addCashAdjustment({
        date: formatDateLocal(date),
        savings,
        expected_amount: expected,
        counted_amount: countedCents / 100,
        note
      });
      onSuccess();
      setAdjustmentModal();
      window.location.reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-income-modal w-80 sm:w-100 p-8 sm:p-10 rounded-lg animate-modalIn">

      <h1 
        className='syne-heading text-[#e2d9f3] font-bold text-2xl sm:text-3xl mb-5'
      >
        <FontAwesomeIcon icon={faUpDown} className='me-2 sm:me-3'/> Cash Adjustment
      </h1>

      <form>
        <div className="mb-4">
          <div>
            <label className='text-[#e2d9f3] syne-heading mb-2 block'>Date</label>
              <DatePicker
                selected={date}
                onChange={(date) => setDate(date)}
                className="border rounded-lg ps-5 pe-10 py-2.5 text-[#e2d9f3] bg-[#0a0818] border-[#2e2460] text-sm cursor-pointer w-63 sm:w-79 mb-3"
              />
          </div>

          <label className="text-[#e2d9f3] text-sm block mb-2">Savings</label>
          <select
            value={savings}
            onChange={(e) => setSavings(e.target.value)}
            className={inputClass}
          >
            {SAVINGS_OPTIONS.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>

        <div className="bg-[#1c1640] border border-[#2e2460] rounded-lg px-4 py-3 mb-4">
          <p className="text-[#6b5f8a] text-xs">System balance</p>
          <p className="text-[#c084fc]  font-bold text-xl">
            {expected === null ? "Loading..." : `₱ ${expected.toLocaleString()}`}
          </p>
        </div>

        <div className="mb-4">
          <label className="text-[#e2d9f3] text-sm block mb-2">
            Amount to be deducted
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Enter the missing amount"
            value={deduct}
            onChange={(e) => setDeduct(e.target.value)}
            className={`${inputClass} no-spinner`}
          />
        </div>

        {/* Live result */}
        <div className="mb-4">
          {isPositive && !hasTwoDecimals && (
            <p className="text-red-400 text-sm font-bold">
              Use at most 2 decimal places.
            </p>
          )}
          {exceedsBalance && (
            <p className="text-red-400 text-sm font-bold">
              That is more than the current balance of ₱{expected.toLocaleString()}.
            </p>
          )}
          {countedCents !== null && (
            <p className="text-red-400 text-sm font-bold">
              Shortage of ₱{(deductionCents / 100).toLocaleString()}. {savings} will drop to ₱{(countedCents / 100).toLocaleString()}.
            </p>
          )}
        </div>

        <div className="mb-6">
          <label className="text-[#e2d9f3] text-sm block mb-2">
            Note <span className="text-[#6b5f8a] ml-1">(optional)</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Missing coins, miscount"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={inputClass}
          />
        </div>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        <div className="flex gap-3">
           <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="w-full px-2 py-2 rounded-lg expenses-button-background font-semibold text-sm disabled:opacity-50"
           >
            {loading ? "Saving..." : "Submit"}
          </button>

          <button
            onClick={() => setAdjustmentModal(false)}
            className="w-full px-2 py-2 rounded-lg border border-[#2e2460] text-[#e2d9f3] text-sm cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>

      </div>
  );
}