import Logo from '../assets/images/logo.png'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {faCreditCard, faRightFromBracket, faArrowRightArrowLeft, faClipboardList, faChartLine, faArrowTrendUp, faArrowTrendDown, faWallet, faM, faCircleQuestion, faListCheck, faListOl, faArrowRotateLeft, faBuildingColumns, faMoneyBill, faScaleBalanced, faUpDown} from '@fortawesome/free-solid-svg-icons'
import FadeIn from '../components/FadeIn'
import DayTime from '../components/DayTime.jsx'
import { useState, useEffect, useCallback } from 'react'
import LogOut from '../modals/LogOut.jsx'
import AddIncome from '../modals/AddIncome.jsx'
import AddExpense from '../modals/AddExpense.jsx'
import { getSummary } from '../api/summary.js'
import { useNavigate } from 'react-router-dom'
import MonthlyGraph from '../components/MonthlyGraph.jsx'
import IncomeVsExpenses from '../components/IncomeVsExpenses.jsx'
import RecentIncome from '../components/RecentIncome.jsx'
import RecentExpenses from '../components/RecentExpenses.jsx'
import TransferMoney from '../modals/TransferMoney.jsx'
import TopCategories from '../components/TopCategories.jsx'
import SavingsInfo from '../modals/SavingsInfo.jsx'
import TopSavings from '../components/TopSavings.jsx'
import MonthlyIncomeGraph from '../components/MonthlyIncomeGraph.jsx'
import InterestChart from '../components/InterestChart.jsx'
import CashAdjustmentChart from '../components/CashAdjustmentChart.jsx'
import CashAdjustmentModal from '../modals/CashAdjustmentModal.jsx'

const DEFAULT_SUMMARY = {
  savings_breakdown: [
    { savings: "Main Wallet", total_income: 0, total_expenses: 0, balance: 0 },
    { savings: "Secondary Wallet", total_income: 0, total_expenses: 0, balance: 0 },
    { savings: "Maya Wallet", total_income: 0, total_expenses: 0, balance: 0 },
    { savings: "Maya Savings", total_income: 0, total_expenses: 0, balance: 0 },
    { savings: "BPI", total_income: 0, total_expenses: 0, balance: 0 },
    { savings: "BDO", total_income: 0, total_expenses: 0, balance: 0 },
    { savings: "MariBank", total_income: 0, total_expenses: 0, balance: 0 },
    { savings: "GoTyme", total_income: 0, total_expenses: 0, balance: 0 },
  ],
  overall_total_income: 0,
  overall_total_expenses: 0,
  overall_balance: 0
};

function Homepage ({handleLogout}){
  const [logoutModal, setLogoutModal] = useState(false);
  const [addIncomeModal, setAddIncomeModal] = useState(false);
  const [addExpenseModal, setAddExpenseModal] = useState(false);
  const [transMoneyModal, setTransMoneyModal] = useState(false);
  const [adjustmentModal, setAdjustmentModal] = useState(false)
  const [summary, setSummary] = useState(DEFAULT_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [modalType, setModalType] = useState(null)
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [topDashboard, setTopDashboard] = useState(false);
  const [monthlyIncome, setMonthlyIncome] = useState(false);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const update = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])


  const fetchSummary = useCallback(async () => {
    try {
      const data = await getSummary();
      setSummary(data);
    } catch (err) {
      console.error("Failed to fetch summary");
    } finally {
      setLoading(false);
    }
  }, []);

  console.log(summary);

  useEffect(() => {
    document.title = "Dashboard";
    fetchSummary();
  }, [fetchSummary]);

  const getSavings = (name) =>
    summary.savings_breakdown.find((item) => item.savings === name);

  // Get each savings individually
  const option1 = getSavings("Main Wallet");
  const option2 = getSavings("Secondary Wallet");
  const option3 = getSavings("Maya Wallet");
  const option4 = getSavings("Maya Savings");
  const option5 = getSavings("BPI");
  const option6 = getSavings("BDO");
  const option7 = getSavings("MariBank");
  const option8 = getSavings("GoTyme");

  const navigate = useNavigate();

  const navigateToIncomePage = () => {
    navigate('/income')
  };
  
  const navigateToExpensePage = () => {
    navigate('/expense')
  };

  const navigateToTransferMoneyPage = () => {
    navigate('/money_transfer_history')
  }

  const navigateToFuturePage = () => {
    navigate('/future')
  }

  const navigateToLoanPage = () => {
    navigate("/loans")
  }

  const navigateToSalaryPage = () => {
    navigate("/salary")
  }

  const togglePanel = () => {
    setIsPanelOpen(!isPanelOpen);
  }

  return(
    <>
    <header className='mx-7 sm:mx-10 mt-10 mb-7 flex justify-between'>
      <div className='flex gap-x-5'>
        <button onClick={togglePanel} className='toggle-button hover:scale-120 transition-transform duration-500'>☰</button>
        <img src={Logo} className='w-20'/>
        <h1 className="text-white syne-heading font-bold mt-2 text-xl">WhyHub</h1>
      </div>
    </header>

    <div onClick={togglePanel} className={`${isPanelOpen ? "fixed inset-0 z-50 backdrop-blur-sm bg-black/20 flex flex-col items-center justify-center animate-backdropIn" : ""}`}>
      <div className={`side-panel ${isPanelOpen ? "open" : ""}`}>
        <div className="text-right">
          <button onClick={togglePanel} className="text-[#c4b8e0] font-bold text-2xl cursor-pointer hover:scale-120 transition-transform duration-500">
            ✕
          </button>
        </div>

        <div>
          <h2 className='text-[#6b5f8a] text-xs sm:text-sm syne-heading mt-5 mb-3'>Primary Actions</h2>
            <div id='primary_actions'>
              <button 
                className='income-button-background py-3 ps-5 w-full text-left rounded-md mb-5 text-sm sm:text-md'
                onClick={() => (setAddIncomeModal(true), setIsPanelOpen(false))}
              >
                  <FontAwesomeIcon icon={faArrowTrendUp} className='me-3'/>Add Income
                </button>
              <button 
                className='expenses-button-background py-3 ps-5 w-full text-left rounded-md text-sm sm:text-md'
                onClick={() => (setAddExpenseModal(true), setIsPanelOpen(false))}
              >
                <FontAwesomeIcon icon={faArrowTrendDown} className='me-3'/>Add Expense
              </button>
            </div>
          </div>

          <div className='mt-10'>
            <h2 className='text-[#6b5f8a] syne-heading mb-3 text-xs sm:text-sm'>Navigations</h2>
              <div id='other_actions'>
                <button 
                  className='bg-transparent border border-[#3b2d6a] text-[#c4b8e0] py-3 ps-5 w-full rounded-md mb-5 hover:bg-[#1c1640] hover:border-[#4c2f8f] cursor-pointer transition-all duration-500 text-left text-sm sm:text-md'
                  onClick={navigateToIncomePage}
                >
                  <FontAwesomeIcon icon={faListCheck} className='me-3'/>Income List
                </button>

                <button 
                  className='bg-transparent border border-[#3b2d6a] text-[#c4b8e0] py-3 ps-5 w-full text-left rounded-md mb-5 hover:bg-[#1c1640] hover:border-[#4c2f8f] cursor-pointer transition-all duration-500 text-sm sm:text-md'
                  onClick={navigateToExpensePage}
                >
                  <FontAwesomeIcon icon={faListOl} className='me-3'/>Expenses List
                </button>

                <button 
                  className='bg-transparent border border-[#3b2d6a] text-[#c4b8e0] py-3 ps-5 w-full text-left rounded-md mb-5 hover:bg-[#1c1640] hover:border-[#4c2f8f] cursor-pointer transition-all duration-500 text-sm sm:text-md'
                  onClick={navigateToSalaryPage}
                >
                  <FontAwesomeIcon icon={faMoneyBill} className='me-3'/>Salary List
                </button>

                <button 
                  className='bg-transparent border border-[#3b2d6a] text-[#c4b8e0] py-3 ps-5 w-full text-left rounded-md mb-5 hover:bg-[#1c1640] hover:border-[#4c2f8f] cursor-pointer transition-all duration-500 text-sm sm:text-md'
                  onClick={navigateToTransferMoneyPage}
                >
                  <FontAwesomeIcon icon={faArrowRotateLeft} className='me-3'/>Money Transfer History
                </button>

                <button
                  className='bg-transparent border border-[#3b2d6a] text-[#c4b8e0] py-3 ps-5 w-full text-left rounded-md mb-5 hover:bg-[#1c1640] hover:border-[#4c2f8f] cursor-pointer transition-all duration-500 text-sm sm:text-md'
                  onClick={() => navigate('/cash-adjustment')}
                >
                  <FontAwesomeIcon icon={faScaleBalanced} className='me-3'/>Adjustment History
                </button>
                
                <button 
                  className='bg-transparent border border-[#3b2d6a] text-[#c4b8e0] py-3 ps-5 w-full text-left rounded-md mb-5 hover:bg-[#1c1640] hover:border-[#4c2f8f] cursor-pointer transition-all duration-500 text-sm sm:text-md'
                  onClick={() => (setLogoutModal(true), setIsPanelOpen(false))}
                >
                  <FontAwesomeIcon icon={faRightFromBracket} className='me-3'/>Logout
                </button>
              </div>
            </div>

          <div className='mt-5'>
            <h2 className='text-[#6b5f8a] syne-heading mb-3 text-xs sm:text-sm'>Other Actions</h2>
              <div id='other_actions'>
                <button className='bg-transparent border border-[#3b2d6a] text-[#c4b8e0] py-3 ps-5 w-full text-left rounded-md mb-5 hover:bg-[rgb(28,22,64)] hover:border-[#4c2f8f] cursor-pointer transition-all duration-500 text-sm sm:text-md'
                onClick={() => (setTransMoneyModal(true), setIsPanelOpen(false))}
                >
                  <FontAwesomeIcon icon={faArrowRightArrowLeft} className='me-3'/>Transfer Money
                </button>

                <button 
                  className='bg-transparent border border-[#3b2d6a] text-[#c4b8e0] py-3 ps-5 w-full text-left rounded-md mb-5 hover:bg-[rgb(28,22,64)] hover:border-[#4c2f8f] cursor-pointer transition-all duration-500 text-sm sm:text-md'
                onClick={() => setAdjustmentModal(true)}
                >
                  <FontAwesomeIcon icon={faUpDown} className='me-3'/>Adjustment
                </button>

                <button 
                  className='bg-transparent border border-[#3b2d6a] text-[#c4b8e0] py-3 ps-5 w-full text-left rounded-md mb-5 hover:bg-[#1c1640] hover:border-[#4c2f8f] cursor-pointer transition-all duration-500 text-sm sm:text-md'
                  onClick={navigateToFuturePage}
                >
                    <FontAwesomeIcon icon={faChartLine} className='me-3'/>Future
                  </button>

                <button 
                  className='bg-transparent border border-[#3b2d6a] text-[#c4b8e0] py-3 ps-5 w-full text-left rounded-md mb-5 hover:bg-[#1c1640] hover:border-[#4c2f8f] cursor-pointer transition-all duration-500 text-sm sm:text-md'
                  onClick={navigateToLoanPage}
                >
                  <FontAwesomeIcon icon={faClipboardList} className='me-2'/> Debt
                </button>
              </div>
            </div>
        </div>
      </div>

    <main className='mx-5 sm:mx-10 mt-13 sm:mt-15'>
      <FadeIn>
        <section id='section_1' className="animate-fadeIn mb-10">
          <h1 className='text-white syne-heading font-bold text-xl sm:text-3xl'>
            <DayTime/>
          </h1>
        </section>
      </FadeIn>

       <FadeIn>
        <div className='flex justify-between mb-5'>
          <h2 className='text-[#6b5f8a] syne-heading mt-0.5 sm:mt-2'>Savings</h2>
          <h1 className='text-[#c4b8e0] font-bold text-lg sm:text-xl'>₱ {summary.overall_balance.toLocaleString()}</h1>
        </div>
        <section className='grid grid-cols-1 lg:grid-cols-4 gap-y-5 lg:gap-y-5 gap-x-0 lg:gap-x-3 mb-20'>

            <div 
              className='group relative overflow-hidden savings-bg-color border-l-5 border-l-[#c084fc] rounded-lg px-7 sm:px-10 py-5 text-[#6b5f8a] cursor-pointer'
              onClick={() => (setModalType("Wallet"), setSelectedAmount(option1.balance + option2.balance))}
            >
            <div className='absolute inset-0 bg-[#c084fc] -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-in-out z-0' />

            <div className='relative z-10'>
              <h1 className='text-[#a78bca] group-hover:text-white mb-5 transition-colors duration-300'>
                <FontAwesomeIcon icon={faWallet} className='me-3 text-[#c084fc] group-hover:text-white transition-colors duration-300' />
                Wallet
              </h1>

              <div>
                <div className='flex justify-between'>
                  <p className='syne-heading group-hover:text-white mt-0.5 sm:mt-0'>Main Wallet</p>
                  <p className='text-[#c4b8e0] group-hover:text-white font-bold text-lg sm:text-xl'>₱ {option1?.balance.toLocaleString() ?? 0}</p>
                </div>
                <hr className='mt-3 mb-3 group-hover:text-white'/>
                <div className='flex justify-between group-hover:text-white'>
                  <p className='syne-heading mt-0.5 sm:mt-0'>Secondary</p>
                  <p className='text-[#c4b8e0] group-hover:text-white font-bold text-lg sm:text-xl'>₱ {option2?.balance.toLocaleString() ?? 0}</p>
                </div>
              </div>
            </div>
          </div>

           <div 
            className='group relative overflow-hidden savings-bg-color border-l-5 border-l-[#00D3B8] rounded-lg px-7 sm:px-10 pt-5 pb-7 sm:py-5 sm:pb-0 text-[#6b5f8a] cursor-pointer'
            onClick={() => (setModalType("Maya"), setSelectedAmount(option3.balance + option4.balance))}
          >
            <div className='absolute inset-0 bg-[#00D3B8] -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-in-out z-0' />

            <div className='relative z-10'>
              <h1 className='text-[#a78bca] group-hover:text-white mb-3 transition-colors duration-300'>
                <FontAwesomeIcon icon={faM} className='me-3 text-[#00D3B8] group-hover:text-white transition-colors duration-300' />
                Maya
              </h1>

              <div>
                <div className='flex justify-between'>
                  <p className='syne-heading group-hover:text-white mt-0.5 sm:mt-0'>Wallet</p>
                  <p className='text-[#c4b8e0] group-hover:text-white font-bold text-lg sm:text-xl'>₱ {option3?.balance.toLocaleString() ?? 0}</p>
                </div>
                <hr className='mt-3 mb-3 group-hover:text-white'/>
                <div className='flex justify-between group-hover:text-white'>
                  <p className='syne-heading mt-0.5 sm:mt-0'>Savings</p>
                  <p className='text-[#c4b8e0] group-hover:text-white font-bold text-lg sm:text-xl'>₱ {option4?.balance.toLocaleString() ?? 0}</p>
                </div>
              </div>
            </div>
          </div>

          <div 
            className='group relative overflow-hidden savings-bg-color border-l-5 border-l-[#B11116] rounded-lg px-7 sm:px-10 pt-5 pb-16 sm:py-5 sm:pb-0 text-[#6b5f8a] cursor-pointer'
            onClick={() => (setModalType("BPI"), setSelectedAmount(option5.balance))}
          >
            <div className='absolute inset-0 bg-[#B11116] -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-in-out z-0' />

            <div className='relative z-10'>
              <h1 className='text-[#a78bca] group-hover:text-white mb-3 transition-colors duration-300'>
                <FontAwesomeIcon icon={faCreditCard} className='me-3 text-[#B11116] group-hover:text-white transition-colors duration-300' />
                BPI
              </h1>

              <h1 className='text-[#c4b8e0] group-hover:text-white font-bold text-xl transition-colors duration-300'>
                ₱ {option5?.balance.toLocaleString() ?? 0}
              </h1>
            </div>
          </div>

          <div 
            className='group relative overflow-hidden savings-bg-color border-l-5 border-l-[#0A3D8F] rounded-lg px-7 sm:px-10 pt-5 pb-16 sm:py-5 sm:pb-0 text-[#6b5f8a] cursor-pointer'
            onClick={() => (setModalType("BDO"), setSelectedAmount(option6.balance))}
          >
            <div className='absolute inset-0 bg-[#0A3D8F] -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-in-out z-0' />

            <div className='relative z-10'>
              <h1 className='text-[#a78bca] group-hover:text-white mb-3 transition-colors duration-300'>
                <FontAwesomeIcon icon={faCreditCard} className='me-3 text-[#0A3D8F] group-hover:text-white transition-colors duration-300' />
                BDO
              </h1>

              <h1 className='text-[#c4b8e0] group-hover:text-white font-bold text-xl transition-colors duration-300'>
                ₱ {option6?.balance.toLocaleString() ?? 0}
              </h1>
            </div>
          </div>

          <div 
            className='group relative overflow-hidden savings-bg-color border-l-5 border-l-[#EA580C] rounded-lg px-7 sm:px-10 pt-5 pb-16 sm:py-5 sm:pb-0 text-[#6b5f8a] cursor-pointer'
            onClick={() => (setModalType("MariBank"), setSelectedAmount(option7.balance))}
          >
            <div className='absolute inset-0 bg-[#EA580C] -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-in-out z-0' />

            <div className='relative z-10'>
              <h1 className='text-[#a78bca] group-hover:text-white mb-3 transition-colors duration-300'>
                <FontAwesomeIcon icon={faBuildingColumns} className='me-3 text-[#EA580C] group-hover:text-white transition-colors duration-300' />
                MariBank
              </h1>

              <h1 className='text-[#c4b8e0] group-hover:text-white font-bold text-xl transition-colors duration-300'>
                ₱ {option7?.balance.toLocaleString() ?? 0}
              </h1>
            </div>
          </div>

          <div 
            className='group relative overflow-hidden savings-bg-color border-l-5 border-l-[#00D4C6] rounded-lg px-7 sm:px-10 pt-5 pb-16 sm:py-5 sm:pb-0 text-[#6b5f8a] cursor-pointer h-auto sm:h-39'
            onClick={() => (setModalType("GoTyme"), setSelectedAmount(option8.balance))}
          >
            <div className='absolute inset-0 bg-[#00D4C6] -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-in-out z-0' />

            <div className='relative z-10'>
              <h1 className='text-[#a78bca] group-hover:text-white mb-3 transition-colors duration-300'>
                <FontAwesomeIcon icon={faCircleQuestion} className='me-3 text-[#00D4C6] group-hover:text-white transition-colors duration-300' />
                GoTyme
              </h1>

              <h1 className='text-[#c4b8e0] group-hover:text-white font-bold text-xl transition-colors duration-300'>
                ₱ {option8?.balance.toLocaleString() ?? 0}
              </h1>
            </div>
          </div>

        </section>
      </FadeIn>

      <FadeIn>
        <div className='mb-5'>
          <button 
            onClick={() => setMonthlyIncome(false)}
            className={`${!monthlyIncome ? "bg-[#2e2460] text-[#c4b8e0]" : "text-[#6b5f8a]"} px-3 py-1 rounded-full cursor-pointer syne-heading me-2 transition-colors duration-500 text-sm sm:text-md`}
          >
            Monthly Expenses
          </button>
          
          <button 
            onClick={() => setMonthlyIncome(true)}
            className={`${monthlyIncome ? "bg-[#2e2460] text-[#c4b8e0]" : "text-[#6b5f8a]"} px-3 py-1 rounded-full cursor-pointer syne-heading transition-colors duration-500 text-sm sm:text-md`}
          >
            Monthly Income
          </button>
        </div>
        <section className='grid grid-cols-1 sm:grid-cols-[1.8fr_1fr] gap-x-0 gap-y-7 sm:gap-y-0 sm:gap-x-5'>
          <div className='bg-[#1c1640] border border-[#2e2460] rounded-lg px-7 pt-8 sm:pt-10 text-[#6b5f8a]'>
            {!monthlyIncome ? (
              <MonthlyGraph/>
            ) : (
              <MonthlyIncomeGraph/>
            )}

            <p 
              className='text-sm text-right mt-5 underline cursor-pointer hover:text-[#c4b8e0] transition-colors duration-500 mb-5'
              onClick={monthlyIncome ? navigateToIncomePage : navigateToExpensePage}
            >
                See All →
            </p>
          </div>

          <div className='bg-[#1c1640] border border-[#2e2460] rounded-lg text-[#6b5f8a] pt-7 pb-5 px-7 sm:px-10'>
            <IncomeVsExpenses/>
          </div>
        </section>
      </FadeIn>

      <FadeIn>
        <section className='mt-15 mb-20'>
          <div className='mb-5'>
            <button 
              onClick={() => setTopDashboard(false)}
              className={`${!topDashboard ? "bg-[#2e2460] text-[#c4b8e0]" : "text-[#6b5f8a]"} px-3 py-1 rounded-full cursor-pointer syne-heading me-2 transition-colors duration-500 text-sm sm:text-md`}
            >
              Top Expense
            </button>
            
            <button 
              onClick={() => setTopDashboard(true)}
              className={`${topDashboard ? "bg-[#2e2460] text-[#c4b8e0]" : "text-[#6b5f8a]"} px-3 py-1 rounded-full cursor-pointer syne-heading transition-colors duration-500 text-sm sm:text-md`}
            >
              Top Savings
            </button>
          </div>
          {!topDashboard ? (
            <TopCategories/>
          ) : (
            <TopSavings/>
          )}
          
        </section>
      </FadeIn>

      <FadeIn>
        <section className='mt-15 mb-20'>
          <InterestChart/>
        </section>
      </FadeIn>

     <FadeIn>
      <section className='mt-15 mb-20'>
        <CashAdjustmentChart/>
      </section>
    </FadeIn>

      <FadeIn>
        <h2 className='text-[#6b5f8a] syne-heading mt-7 mb-3'>Recent Transaction</h2>
        <section className='grid grid-cols-1 sm:grid-cols-2 gap-x-0 gap-y-7 sm:gap-y-0 sm:gap-x-5'>

          <div className='bg-[#1c1640] border border-[#2e2460] rounded-lg px-7 sm:px-10 py-7 text-[#6b5f8a]'>
            <div className='flex justify-between mb-7'>
              <p className='text-[#c4b8e0] font-bold text-xl syne-heading'>Recent Incomes</p>
              <p 
                className='text-sm underline cursor-pointer mt-1 hover:text-[#c4b8e0] transition-colors duration-500'
                onClick={navigateToIncomePage}
              >
                  See All →
              </p>
            </div>
            <RecentIncome isMobile={isMobile}/>
          </div>

          <div className='bg-[#1c1640] border border-[#2e2460] rounded-lg px-7 sm:px-10 py-7 text-[#6b5f8a]'>
            <div className='flex justify-between'>
              <p className='text-[#c4b8e0] mb-5 font-bold text-xl syne-heading'>Recent Expenses</p>
              <p 
                className='text-sm underline cursor-pointer mt-1 hover:text-[#c4b8e0] transition-colors duration-500'
                onClick={navigateToExpensePage}
              >
                  See All →
              </p>
            </div>
            <RecentExpenses isMobile={isMobile}/>
          </div>
        </section>
      </FadeIn>
     
    </main>

    <footer className='mt-20 px-10 py-4 text-[#6b5f8a] syne-heading border-t border-t-[#2e2460] text-xs sm:text-sm text-center'>
      <p className='opacity-60 tracking-wide'>Built for personal use by Bari. --- <span className='text-[#c4b8e0] font-bold'>WhyHub &#169; {currentYear}</span></p>
    </footer>

    {logoutModal &&
      <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/70 flex flex-col items-center justify-center animate-backdropIn"
          onClick={() => setLogoutModal(false)}
      >
        <LogOut 
          handleLogout={handleLogout}  
          setLogoutModal={setLogoutModal}
        />
      </div>
    }

    {addIncomeModal &&
      <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex flex-col items-center justify-center animate-backdropIn">
        <AddIncome 
          setAddIncomeModal={setAddIncomeModal}
          onSuccess={fetchSummary}
        />
      </div>
    }

    {addExpenseModal &&
      <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex flex-col items-center justify-center animate-backdropIn">
        <AddExpense 
          setAddExpenseModal={setAddExpenseModal}
          onSuccess={fetchSummary}
        />
      </div>
    }

    {transMoneyModal &&
      <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex flex-col items-center justify-center animate-backdropIn">
        <TransferMoney 
          setTransMoneyModal={setTransMoneyModal}
          onSuccess={fetchSummary}
        />
      </div>
    }

    {modalType &&
      <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex flex-col items-center justify-center animate-backdropIn">
        <SavingsInfo 
          type={modalType}
          selectedAmount={selectedAmount}
          onClose={() => setModalType(null)}
        />
      </div>
    }

    {adjustmentModal &&
      <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex flex-col items-center justify-center animate-backdropIn">
        <CashAdjustmentModal 
          onSuccess={fetchSummary} 
          setAdjustmentModal={setAdjustmentModal}
        />
      </div>
    }
    </>
  )
}

export default Homepage