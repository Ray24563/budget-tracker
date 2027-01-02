import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faScaleBalanced, faCalendar, faWallet, faCreditCard, faM, faBuildingColumns, faCircleQuestion } from "@fortawesome/free-solid-svg-icons";
import { getAllCashAdjustments, deleteCashAdjustment } from "../api/cashAdjustment";
import { DateFormatter } from "../utils/DateFormatter";
import { formatTime } from "../utils/formatTime";
import AdjustmentInfo from "../modals/AdjustmentInfo";

const getVisiblePages = (currentPage, totalPages) => {
  const maxVisible = 3;
  let start = Math.max(1, currentPage - 1);
  let end = Math.min(totalPages, start + maxVisible - 1);
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
};

const getSavingsBadgeClass = (savings) => {
  if (savings === "Main Wallet" || savings === "Secondary Wallet")
    return "bg-[rgba(139,92,246,0.12)] text-[rgb(196,181,253)] border border-[rgba(139,92,246,0.22)]";
  if (savings === "Maya Wallet" || savings === "Maya Savings")
    return "bg-[rgba(52,211,153,0.1)] text-[rgb(110,231,183)] border border-[rgba(52,211,153,0.25)]";
  if (savings === "BPI")
    return "bg-[rgba(178,34,34,0.1)] text-[rgb(248,113,113)] border border-[rgba(178,34,34,0.25)]";
  if (savings === "BDO")
    return "bg-[rgba(10,61,143,0.1)] text-[rgb(96,165,250)] border border-[rgba(10,61,143,0.25)]";
  if (savings === "MariBank")
    return "bg-[rgba(234,88,12,0.1)] text-[rgb(253,186,116)] border border-[rgba(234,88,12,0.25)]";
  if (savings === "GoTyme")
    return "bg-[rgba(0,212,198,0.1)] text-[#00D4C6] border border-[rgba(0,212,198,0.25)]";
  return "text-[#e2d9f3] border border-[#3b2d6a]";
};

const getSavingsIcon = (savings) => {
  if (savings === "Main Wallet" || savings === "Secondary Wallet") return faWallet;
  if (savings === "Maya Wallet" || savings === "Maya Savings") return faM;
  if (savings === "BPI" || savings === "BDO") return faCreditCard;
  if (savings === "MariBank") return faBuildingColumns;
  if (savings === "GoTyme") return faCircleQuestion;
  return faWallet;
};

export default function CashAdjustmentPage() {
  const navigate = useNavigate();

  const [selectedMonth, setSelectedMonth] = useState("all");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSource, setSelectedSource] = useState(null);
  const [selectedSavings, setSelectedSavings] = useState(null);
  const [expectedAmount, setExpectedAmount] = useState(null);
  const [countedAmount, setCountedAmount] = useState(null);
  const [selectedDifference, setSelectedDifference] = useState(null);
  const [selectedID, setSelectedID] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [infoModal, setInfoModal] = useState(false);
  const [confirmationModal, setConfirmationModal] = useState(false);

  const itemsPerPage = 7;

  // Build month options like "January 2027", "December 2026" sorted newest-first
  const monthOptions = [...new Set(data.map((item) => item.date.slice(0, 7)))]
    .sort((a, b) => b.localeCompare(a))
    .map((key) => {
      const [y, m] = key.split("-").map(Number);
      const label = new Date(y, m - 1, 1).toLocaleString("en-US", {
        month: "long",
        year: "numeric",
      });
      return { value: key, label };
    });

  const entries =
    selectedMonth === "all"
      ? data
      : data.filter((item) => item.date.startsWith(selectedMonth));

  const totalPages = Math.max(1, Math.ceil(entries.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = entries.slice(startIndex, startIndex + itemsPerPage);
  const visiblePages = getVisiblePages(currentPage, totalPages);

  useEffect(() => {
    const update = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedMonth]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      setData(await getAllCashAdjustments());
      setError("");
    } catch {
      setError("Failed to load cash adjustments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Cash Adjustment";
    fetchData();
  }, [fetchData]);

  const handleDelete = async (id) => {
    try {
      await deleteCashAdjustment(id);
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const groupedItems = Object.entries(
    currentItems.reduce((groups, item) => {
      if (!groups[item.date]) groups[item.date] = [];
      groups[item.date].push(item);
      return groups;
    }, {})
  );

  return (
    <>
      <header className="px-5 sm:px-20 pt-15 sm:pt-20">
        <h1
          className="text-[#e2d9f3] syne-heading sm:text-5xl text-[1.8em] font-bold cursor-pointer"
          onClick={() => navigate("/")}
        >
          <FontAwesomeIcon icon={faScaleBalanced} className="me-3 text-[#6b5f8a]" />
          Adjustment History
        </h1>
      </header>

      <main className="mx-5 sm:mx-20 mt-10">
        {/* Controls */}
        <div className="flex gap-x-5 items-center justify-end mb-6">
          <p className="syne-heading text-[#e2d9f3] sm:text-lg text-sm">Filter Month:</p>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-[#0a0818] border border-[#2e2460] text-[#e2d9f3] rounded-lg px-3 py-2 text-sm"
          >
            <option value="all">All</option>
            {monthOptions.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        {loading ? (
          <p className="text-[#6b5f8a]">Loading...</p>
        ) : (
          <>
            {entries.length === 0 ? (
              <p className="text-[#6b5f8a]">No cash adjustments found.</p>
            ) : (
              <>
                <div className="animate-tableIn" key={currentPage}>
                  {/* DESKTOP */}
                  {!isMobile && (
                    <div className="flex flex-col">
                      {groupedItems.map(([date, items], index, arr) => (
                        <div key={date} className="flex flex-col">
                          <div className="flex gap-x-5">
                            <div className="flex flex-col items-center">
                              <div className="w-10 h-10 rounded-full border border-[#3b2d6a] bg-[#1c1640] flex items-center justify-center">
                                <FontAwesomeIcon icon={faCalendar} className="text-[#6d28d9] text-sm" />
                              </div>
                              {index < arr.length - 1 && (
                                <div className="w-px h-full bg-[#3b2d6a]" />
                              )}
                            </div>

                            <div className="mt-0.5 grow">
                              <p className="text-[#e2d9f3] text-lg syne-heading mb-5 font-bold">
                                {DateFormatter(date)}
                              </p>
                              {[...items].reverse().map((item) => (
                                <div
                                  key={item.id}
                                  onClick={() => (
                                    setInfoModal(true),
                                    setSelectedDate(item.date),
                                    setSelectedID(item.id),
                                    setExpectedAmount(item.expected_amount),
                                    setCountedAmount(item.counted_amount),
                                    setSelectedDifference(item.difference),
                                    setSelectedNote(item.note),
                                    setSelectedSource(item.source),
                                    setSelectedSavings(item.savings),
                                    setSelectedTime(item.time)
                                  )}
                                  className="flex items-center justify-between bg-white/[0.024] border border-[rgba(167,139,250,0.07)] w-full pt-4 pb-5 px-5 mb-7 rounded-xl cursor-pointer"
                                >
                                  <div className="flex items-center">
                                    <FontAwesomeIcon
                                      className={`p-2 text-sm me-3 rounded-lg ${getSavingsBadgeClass(item.savings)}`}
                                      icon={getSavingsIcon(item.savings)}
                                    />
                                    <div>
                                      <p className="text-[#e2d9f3] syne-heading text-lg font-bold mt-1 mb-1">
                                        {item.note || (item.difference < 0 ? "Cash Shortage" : "Cash Overage")}
                                      </p>
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <p className={`inline-block pt-0.5 pb-1 font-bold px-2 rounded-md text-xs ${getSavingsBadgeClass(item.savings)}`}>
                                          &bull; {item.savings}
                                        </p>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-5">
                                    <div className="flex flex-col text-right">
                                      <span className={`font-bold text-lg ${item.difference < 0 ? "text-red-400" : "text-green-400"}`}>
                                        {item.difference < 0 ? "-" : "+"} ₱ {Math.abs(item.difference).toLocaleString()}
                                      </span>
                                      <p className="text-[#9b8ab8] text-xs">
                                        {item.difference < 0 ? "Shortage" : "Overage"}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* MOBILE */}
                  {isMobile && (
                    <div className="flex flex-col gap-6">
                      {groupedItems.map(([date, items]) => (
                        <div key={date}>
                          <div className="flex items-center gap-3 mb-3">
                            <div className="h-px flex-1 bg-[#2e2460]" />
                            <span className="text-[#e2d9f3] text-sm bg-[#2e2460]/80 px-4 py-1 rounded-full syne-heading font-bold">
                              {DateFormatter(date)}
                            </span>
                            <div className="h-px flex-1 bg-[#2e2460]" />
                          </div>

                          <div className="flex flex-col-reverse gap-y-7">
                            {items.map((item) => (
                              <div
                                key={item.id}
                                onClick={() => (
                                  setInfoModal(true),
                                  setSelectedDate(item.date),
                                  setSelectedID(item.id),
                                  setExpectedAmount(item.expected_amount),
                                  setCountedAmount(item.counted_amount),
                                  setSelectedDifference(item.difference),
                                  setSelectedNote(item.note),
                                  setSelectedSource(item.source),
                                  setSelectedSavings(item.savings),
                                  setSelectedTime(item.time)
                                )}
                                className="flex justify-between items-center px-2"
                              >
                                <div>
                                  <p className="text-[#9b8ab8] text-xs">
                                    <span className={`${(item.savings === "Maya Wallet" || item.savings === "Maya Savings") ? "text-[rgb(110,231,183)]" : item.savings === "BPI" ? "text-[rgb(248,113,113)]" : item.savings === "BDO" ? "text-[rgb(96,165,250)]" : item.savings === "GoTyme" ? "text-[#00D4C6]" : item.savings === "MariBank" ? "text-[rgb(253,186,116)]" : "text-[#c084fc] font-bold syne-heading"}`}>{item.savings}</span> · {formatTime(item.time)}
                                  </p>
                                  <p className="text-[#e2d9f3] syne-heading text-md truncate w-45 font-bold mt-1">
                                    {item.note || (item.difference < 0 ? "Cash Shortage" : "Cash Overage")}
                                  </p>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                  <span className={`font-bold text-md ${item.difference < 0 ? "text-red-400" : "text-green-400"}`}>
                                    {item.difference < 0 ? "-" : "+"} ₱ {Math.abs(item.difference).toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Pagination */}
                <div className="flex justify-between flex-col gap-y-10 sm:gap-y-0 sm:flex-row-reverse mt-8 mb-15">
                  <div className="flex justify-center items-center gap-2">
                    <button
                      onClick={() => setCurrentPage((p) => p - 1)}
                      disabled={currentPage === 1}
                      className="rounded-full sm:rounded-lg sm:border sm:border-[#3b2d6a] text-[#a78bca] disabled:opacity-30 hover:border-[#4c2f8f] hover:text-[#e2d9f3] transition-all duration-150 disabled:cursor-not-allowed cursor-pointer sm:px-4 sm:py-2 px-2.5 pb-1 pt-0.5 sm:p-0 text-sm sm:text-md font-bold"
                    >
                      {isMobile ? "<" : "← Prev"}
                    </button>

                    {visiblePages[0] > 1 && (
                      <>
                        <button
                          onClick={() => setCurrentPage(1)}
                          className="w-9 h-9 rounded-full sm:rounded-lg text-sm font-medium transition-all duration-150 border border-[#3b2d6a] text-[#a78bca] hover:border-[#4c2f8f] hover:text-[#e2d9f3]"
                        >
                          1
                        </button>
                        {visiblePages[0] > 2 && <span className="text-[#6b5f8a]">...</span>}
                      </>
                    )}

                    {visiblePages.map((page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-9 h-9 rounded-full sm:rounded-lg text-sm font-medium transition-all duration-150 ${
                          currentPage === page
                            ? "text-[#f0eaff] bg-[#2e2460]"
                            : "border border-[#3b2d6a] text-[#a78bca] hover:border-[#4c2f8f] hover:text-[#e2d9f3]"
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                    {visiblePages[visiblePages.length - 1] < totalPages && (
                      <>
                        {visiblePages[visiblePages.length - 1] < totalPages - 1 && (
                          <span className="text-[#6b5f8a]">...</span>
                        )}
                        <button
                          onClick={() => setCurrentPage(totalPages)}
                          className="w-9 h-9 rounded-full sm:rounded-lg text-sm font-medium transition-all duration-150 border border-[#3b2d6a] text-[#a78bca] hover:border-[#4c2f8f] hover:text-[#e2d9f3]"
                        >
                          {totalPages}
                        </button>
                      </>
                    )}

                    <button
                      onClick={() => setCurrentPage((p) => p + 1)}
                      disabled={currentPage === totalPages}
                      className="rounded-full sm:rounded-lg sm:border sm:border-[#3b2d6a] text-[#a78bca] disabled:opacity-30 hover:border-[#4c2f8f] hover:text-[#e2d9f3] transition-all duration-150 disabled:cursor-not-allowed cursor-pointer sm:px-4 sm:py-2 px-2.5 pb-1 pt-0.5 sm:p-0 text-sm sm:text-md font-bold"
                    >
                      {isMobile ? ">" : "Next →"}
                    </button>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </main>

      {infoModal && (
        <div
          className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex flex-col items-center justify-center animate-backdropIn"
          onClick={() => setInfoModal(false)}
        >
          <AdjustmentInfo
            expectedAmount={expectedAmount}
            selectedDate={selectedDate}
            selectedSource={selectedSource}
            selectedSavings={selectedSavings}
            setConfirmationModal={setConfirmationModal}
            selectedID={selectedID}
            selectedNote={selectedNote}
            setInfoModal={setInfoModal}
            selectedTime={selectedTime}
            countedAmount={countedAmount}
            selectedDifference={selectedDifference}
            handleDelete={handleDelete}
          />
        </div>
      )}
    </>
  );
}