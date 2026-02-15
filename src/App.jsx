import { useState, useEffect } from 'react';
import { LayoutDashboard, CreditCard, DollarSign, PieChart, Menu, X } from 'lucide-react';
import Dashboard from './components/Dashboard';
import SubscriptionTracker from './components/SubscriptionTracker';
import IncomeTracker from './components/IncomeTracker';
import ExpenseTracker from './components/ExpenseTracker';
import ExportButton from './components/ExportButton';
import ChatHelper from './components/ChatHelper';
import {
  initializeStorage,
  getSubscriptions, addSubscription, updateSubscription, deleteSubscription,
  getIncome, addIncome, updateIncome, deleteIncome,
  getExpenses, addExpense, updateExpense, deleteExpense
} from './utils/storage';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [data, setData] = useState({
    subscriptions: [],
    income: [],
    expenses: [],
  });

  // Load data on mount
  useEffect(() => {
    initializeStorage();
    refreshData();
  }, []);

  const refreshData = () => {
    setData({
      subscriptions: getSubscriptions(),
      income: getIncome(),
      expenses: getExpenses(),
    });
  };

  // Handlers (wrapped to pass to components)
  const handlers = {
    sub: { add: (d) => { addSubscription(d); refreshData(); }, update: (id, d) => { updateSubscription(id, d); refreshData(); }, delete: (id) => { deleteSubscription(id); refreshData(); } },
    inc: { add: (d) => { addIncome(d); refreshData(); }, update: (id, d) => { updateIncome(id, d); refreshData(); }, delete: (id) => { deleteIncome(id); refreshData(); } },
    exp: { add: (d) => { addExpense(d); refreshData(); }, update: (id, d) => { updateExpense(id, d); refreshData(); }, delete: (id) => { deleteExpense(id); refreshData(); } }
  };

  // Tab configuration
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
    { id: 'income', label: 'Income', icon: DollarSign },
    { id: 'expenses', label: 'Expenses', icon: PieChart },
  ];

  return (
    <div className="min-h-screen bg-brand-background font-sans text-brand-text-primary flex flex-col md:flex-row">

      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-brand-surface border-b border-white/5 sticky top-0 z-50">
        <div className="flex items-center">
          <div className="w-8 h-8 rounded-lg bg-brand-primary flex items-center justify-center text-black font-bold mr-3">
            F
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Finance<span className="text-brand-primary">Flow</span>
          </h1>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gray-300">
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-[65px] z-40 bg-brand-background p-4 animate-in slide-in-from-top-10">
          <div className="flex flex-col space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); setMobileMenuOpen(false); }}
                  className={`flex items-center px-4 py-3 rounded-xl font-medium transition-all ${activeTab === tab.id
                    ? 'bg-brand-primary text-black font-bold'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                  <Icon className={`h-5 w-5 mr-3 ${activeTab === tab.id ? 'text-black' : 'text-gray-500'}`} />
                  {tab.label}
                </button>
              );
            })}
            <div className="mt-4 pt-4 border-t border-white/10">
              <ExportButton />
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-brand-surface border-r border-white/5 fixed h-full z-10">
        <div className="p-6">
          <div className="flex items-center mb-10">
            <div className="w-10 h-10 rounded-xl bg-brand-primary shadow-[0_0_20px_rgba(191,245,73,0.3)] flex items-center justify-center text-black font-bold text-xl mr-3">
              F
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Finance<span className="text-brand-primary">Flow</span>
            </h1>
          </div>

          <nav className="space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-4 py-3 rounded-xl font-medium transition-all group ${isActive
                    ? 'bg-brand-primary text-black font-bold shadow-[0_0_15px_rgba(191,245,73,0.3)]'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                  <Icon className={`h-5 w-5 mr-3 transition-colors ${isActive ? 'text-black' : 'text-gray-600 group-hover:text-gray-300'}`} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-white/5">
          <ExportButton />
          <p className="text-xs text-gray-600 mt-4 text-center">v1.5 Dark Mode</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 lg:p-10 max-w-7xl mx-auto w-full">
        <div className="animate-in fade-in duration-500">
          {activeTab === 'dashboard' && (
            <Dashboard
              subscriptions={data.subscriptions}
              income={data.income}
              expenses={data.expenses}
            />
          )}

          {activeTab === 'subscriptions' && (
            <SubscriptionTracker
              subscriptions={data.subscriptions}
              onAdd={handlers.sub.add}
              onUpdate={handlers.sub.update}
              onDelete={handlers.sub.delete}
            />
          )}

          {activeTab === 'income' && (
            <IncomeTracker
              income={data.income}
              onAdd={handlers.inc.add}
              onUpdate={handlers.inc.update}
              onDelete={handlers.inc.delete}
            />
          )}

          {activeTab === 'expenses' && (
            <ExpenseTracker
              expenses={data.expenses}
              onAdd={handlers.exp.add}
              onUpdate={handlers.exp.update}
              onDelete={handlers.exp.delete}
            />
          )}
        </div>
      </main>

      <ChatHelper data={data} />
    </div>
  );
}

export default App;
