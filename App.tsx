
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Minus, 
  LayoutDashboard, 
  History, 
  PieChart as PieIcon, 
  Edit3, 
  Check, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight,
  PlusCircle,
  X,
  TrendingUp,
  Calculator
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

import { Transaction, TransactionType, ExpenseCategory, UserProfile } from './types';
import { 
  CATEGORIES, 
  STORAGE_KEY_TRANSACTIONS, 
  STORAGE_KEY_USER, 
  APP_NAME 
} from './constants';
import { formatCurrency, toBanglaNumber } from './utils/formatters';
import TransactionCard from './components/TransactionCard';
import ConfirmationModal from './components/ConfirmationModal';
import CalculatorKeypad from './components/CalculatorKeypad';

const App: React.FC = () => {
  // --- States ---
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [user, setUser] = useState<UserProfile>({ name: 'নুরুল ইসলাম' });
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [addType, setAddType] = useState<TransactionType>('income');
  
  // Form States
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<ExpenseCategory>(CATEGORIES[0]);
  const [note, setNote] = useState('');
  
  // Modal for deletion
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // --- Effects ---
  useEffect(() => {
    const savedTransactions = localStorage.getItem(STORAGE_KEY_TRANSACTIONS);
    const savedUser = localStorage.getItem(STORAGE_KEY_USER);
    if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  }, [user]);

  // --- Computed Values ---
  const totalIncome = useMemo(() => 
    transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0)
  , [transactions]);

  const totalExpense = useMemo(() => 
    transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0)
  , [transactions]);

  const balance = totalIncome - totalExpense;

  const categoryData = useMemo(() => {
    const data: { name: string; value: number }[] = CATEGORIES.map(cat => ({
      name: cat,
      value: transactions
        .filter(t => t.type === 'expense' && t.category === cat)
        .reduce((acc, curr) => acc + curr.amount, 0)
    })).filter(item => item.value > 0);
    return data;
  }, [transactions]);

  const monthlyData = useMemo(() => {
    const groups: { [key: string]: { income: number, expense: number } } = {};
    transactions.forEach(t => {
      const day = t.date;
      if (!groups[day]) groups[day] = { income: 0, expense: 0 };
      if (t.type === 'income') groups[day].income += t.amount;
      else groups[day].expense += t.amount;
    });

    return Object.keys(groups).sort().map(date => ({
      date: toBanglaNumber(date.split('-').slice(1).join('/')),
      আয়: groups[date].income,
      ব্যয়: groups[date].expense
    })).slice(-7);
  }, [transactions]);

  // --- Handlers ---
  const handleAddTransaction = () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: addType,
      amount: Number(amount),
      date,
      category: addType === 'expense' ? category : undefined,
      note,
      timestamp: Date.now()
    };

    setTransactions(prev => [newTransaction, ...prev]);
    setShowAddModal(false);
    setAmount('');
    setNote('');
  };

  const confirmDelete = () => {
    if (deleteId) {
      setTransactions(prev => prev.filter(t => t.id !== deleteId));
      setDeleteId(null);
    }
  };

  const handleCalculatorApply = (calcAmount: string, calcNote?: string) => {
    setAmount(calcAmount);
    if (calcNote) setNote(calcNote);
    setShowCalculator(false);
  };

  const COLORS = ['#10b981', '#f43f5e', '#3b82f6', '#f59e0b', '#8b5cf6'];

  return (
    <div className="max-w-md mx-auto min-h-screen pb-24 relative overflow-x-hidden">
      {/* --- Gradient Background --- */}
      <div className="fixed inset-0 bg-slate-50 -z-10">
        <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-b-[40px] shadow-lg shadow-indigo-100"></div>
      </div>

      {/* --- Header --- */}
      <header className="px-6 pt-10 pb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 text-white font-bold text-xl">
              {user.name.charAt(0)}
            </div>
            <div className="text-white">
              <div className="flex items-center gap-2 group">
                {isEditingUser ? (
                  <div className="flex items-center gap-1">
                    <input 
                      autoFocus
                      className="bg-white/10 border-b border-white outline-none px-1 text-white w-32"
                      value={user.name}
                      onChange={(e) => setUser({ ...user, name: e.target.value })}
                      onBlur={() => setIsEditingUser(false)}
                      onKeyDown={(e) => e.key === 'Enter' && setIsEditingUser(false)}
                    />
                    <Check size={16} className="cursor-pointer" onClick={() => setIsEditingUser(false)} />
                  </div>
                ) : (
                  <>
                    <h2 className="text-xl font-bold">{user.name}</h2>
                    <Edit3 
                      size={14} 
                      className="opacity-60 cursor-pointer hover:opacity-100 transition-opacity" 
                      onClick={() => setIsEditingUser(true)}
                    />
                  </>
                )}
              </div>
              <p className="text-white/70 text-sm">এর ব্যক্তিগত হিসাব</p>
            </div>
          </div>
          <div className="relative">
             <div className="bg-white/20 p-2 rounded-xl border border-white/20 text-white">
               <Wallet size={20} />
             </div>
          </div>
        </div>
      </header>

      <main className="px-5 space-y-6">
        {/* --- Summary Cards --- */}
        <section className="grid grid-cols-1 gap-4">
          <div className="glass-card rounded-[32px] p-8 shadow-xl shadow-indigo-200/50 flex flex-col items-center text-center">
            <span className="text-slate-500 text-sm font-medium mb-1">অবশিষ্ট ব্যালেন্স</span>
            <h1 className="text-4xl font-bold text-slate-800 tracking-tight">
              {formatCurrency(balance)}
            </h1>
            <div className="mt-8 grid grid-cols-2 gap-8 w-full">
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mb-1">
                  <ArrowUpRight size={20} />
                </div>
                <span className="text-xs text-slate-400 font-medium">মোট আয়</span>
                <span className="text-emerald-600 font-bold">{formatCurrency(totalIncome)}</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mb-1">
                  <ArrowDownRight size={20} />
                </div>
                <span className="text-xs text-slate-400 font-medium">মোট ব্যয়</span>
                <span className="text-rose-600 font-bold">{formatCurrency(totalExpense)}</span>
              </div>
            </div>
          </div>
        </section>

        {activeTab === 'dashboard' ? (
          <>
            {transactions.length === 0 ? (
              <div className="bg-white/50 border-2 border-dashed border-slate-200 rounded-3xl p-10 flex flex-col items-center justify-center text-center opacity-70">
                <div className="bg-slate-100 p-4 rounded-full mb-4">
                  <LayoutDashboard size={32} className="text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700 mb-1">এখনো কোনো ডাটা নেই</h3>
                <p className="text-sm text-slate-500">নিচের বাটনটি ব্যবহার করে আপনার প্রথম এন্ট্রি যোগ করুন</p>
              </div>
            ) : (
              <div className="space-y-6 pb-4">
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <PieIcon size={18} className="text-indigo-500" /> ব্যয়ের বিন্যাস
                  </h3>
                  {categoryData.length > 0 ? (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categoryData}
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            animationBegin={0}
                            animationDuration={1500}
                          >
                            {categoryData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip 
                            formatter={(value: number) => formatCurrency(value)}
                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-40 flex items-center justify-center text-slate-400 italic text-sm">ব্যয়ের কোনো রেকর্ড নেই</div>
                  )}
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {categoryData.map((cat, idx) => (
                      <div key={cat.name} className="flex items-center gap-1.5 overflow-hidden">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                        <span className="text-[10px] text-slate-500 truncate font-medium">{cat.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <TrendingUp size={18} className="text-indigo-500" /> লেনদেনের গতিধারা
                  </h3>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyData}>
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                        <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px' }} formatter={(val: number) => formatCurrency(val)} />
                        <Bar dataKey="আয়" fill="#10b981" radius={[4, 4, 0, 0]} barSize={12} />
                        <Bar dataKey="ব্যয়" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={12} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <section className="space-y-4 animate-in slide-in-from-right-10 duration-300">
            <h3 className="text-lg font-bold text-slate-800 flex items-center justify-between">
              সাম্প্রতিক লেনদেন
              <span className="text-sm font-normal text-slate-500">{toBanglaNumber(transactions.length)} টি এন্ট্রি</span>
            </h3>
            {transactions.length === 0 ? (
              <div className="py-20 text-center">
                 <p className="text-slate-400">ইতিহাসে দেখার মতো কিছু নেই</p>
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map(t => (
                  <TransactionCard 
                    key={t.id} 
                    transaction={t} 
                    onDelete={(id) => setDeleteId(id)} 
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* --- Bottom Navigation --- */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto h-20 bg-white border-t border-slate-100 px-8 flex items-center justify-between z-40">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'dashboard' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <LayoutDashboard size={24} strokeWidth={activeTab === 'dashboard' ? 2.5 : 2} />
          <span className="text-[10px] font-bold">ড্যাশবোর্ড</span>
        </button>

        <button 
          onClick={() => setShowAddModal(true)}
          className="absolute -top-10 left-1/2 -translate-x-1/2 w-20 h-20 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-xl shadow-indigo-200 border-8 border-slate-50 active:scale-95 transition-transform"
        >
          <Plus size={36} strokeWidth={3} />
        </button>

        <button 
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'history' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <History size={24} strokeWidth={activeTab === 'history' ? 2.5 : 2} />
          <span className="text-[10px] font-bold">লেনদেনসমূহ</span>
        </button>
      </nav>

      {/* --- Add Transaction Modal --- */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-t-[40px] p-8 pb-12 animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold text-slate-800">নতুন এন্ট্রি</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 bg-slate-100 rounded-full text-slate-500">
                <X size={20} />
              </button>
            </div>

            <div className="bg-slate-100 p-1.5 rounded-2xl flex mb-6">
              <button 
                onClick={() => setAddType('income')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${addType === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}
              >
                <PlusCircle size={20} /> ইনকাম
              </button>
              <button 
                onClick={() => setAddType('expense')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${addType === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}
              >
                <Minus size={20} /> খরচ
              </button>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">অ্যামাউন্ট (৳)</label>
                <div className="flex items-center gap-2 border-b-2 border-slate-100 pb-2 focus-within:border-indigo-500 transition-colors">
                  <input 
                    type="number" 
                    placeholder="০.০০"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full text-3xl font-bold outline-none bg-transparent"
                  />
                  <button 
                    onClick={() => setShowCalculator(true)}
                    className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl hover:bg-indigo-100 transition-colors"
                    title="স্মার্ট ক্যালকুলেটর"
                  >
                    <Calculator size={24} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">তারিখ</label>
                  <input 
                    type="date" 
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-50 p-4 rounded-2xl outline-none font-medium text-slate-700"
                  />
                </div>
                {addType === 'expense' && (
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">ক্যাটাগরি</label>
                    <select 
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                      className="w-full bg-slate-50 p-4 rounded-2xl outline-none font-medium text-slate-700 appearance-none"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">নোট / উৎস</label>
                <input 
                  type="text" 
                  placeholder="সংক্ষেপে লিখুন..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full bg-slate-50 p-4 rounded-2xl outline-none font-medium text-slate-700"
                />
              </div>

              <button 
                onClick={handleAddTransaction}
                disabled={!amount || Number(amount) <= 0}
                className={`w-full py-5 rounded-2xl font-bold text-lg text-white shadow-xl mt-6 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 ${addType === 'income' ? 'bg-emerald-500 shadow-emerald-200' : 'bg-rose-500 shadow-rose-200'}`}
              >
                {addType === 'income' ? 'ইনকাম যোগ করুন' : 'খরচ যোগ করুন'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- Smart Calculator Component --- */}
      {showCalculator && (
        <CalculatorKeypad 
          initialValue={amount}
          onClose={() => setShowCalculator(false)}
          onApply={handleCalculatorApply}
        />
      )}

      {/* --- Deletion Confirmation --- */}
      <ConfirmationModal 
        isOpen={!!deleteId}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
        message="এই লেনদেনটি মুছে ফেললে তা আর ফিরে পাওয়া যাবে না।"
      />
    </div>
  );
};

export default App;
