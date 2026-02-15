import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths, parseISO, isWithinInterval } from 'date-fns';
import { TrendingUp, TrendingDown, AlertCircle, Calendar } from 'lucide-react';
import { getCategoryColor } from '../data/constants';
import { isSubscriptionStale, INITIAL_ASSETS } from '../data/sampleData';
import PerformanceChart from './PerformanceChart';
import AssetsChart from './AssetsChart';
import SubscriptionLogos from './SubscriptionLogos';

const Dashboard = ({ subscriptions, income, expenses }) => {
    // Calculate expense breakdown by category
    const expensesByCategory = expenses.reduce((acc, expense) => {
        const existing = acc.find((item) => item.name === expense.category);
        if (existing) {
            existing.value += expense.amount;
        } else {
            acc.push({ name: expense.category, value: expense.amount });
        }
        return acc;
    }, []);

    // Calculate monthly spending trends (last 6 months)
    const last6Months = eachMonthOfInterval({
        start: subMonths(new Date(), 5),
        end: new Date(),
    });

    const monthlySpending = last6Months.map((month) => {
        const monthStart = startOfMonth(month);
        const monthEnd = endOfMonth(month);

        const monthExpenses = expenses.filter((expense) => {
            const expenseDate = parseISO(expense.date);
            return isWithinInterval(expenseDate, { start: monthStart, end: monthEnd });
        });

        const total = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);

        return {
            month: format(month, 'MMM yyyy'),
            amount: total,
        };
    });

    // Calculate Net Savings & Assets Trend (Last 12 months for better view)
    const last12Months = eachMonthOfInterval({
        start: subMonths(new Date(), 11),
        end: new Date(),
    });

    let cumulativeAssets = INITIAL_ASSETS;

    const performanceData = last12Months.map((month) => {
        const monthStart = startOfMonth(month);
        const monthEnd = endOfMonth(month);

        const monthIncome = income
            .filter((inc) => isWithinInterval(parseISO(inc.date), { start: monthStart, end: monthEnd }))
            .reduce((sum, inc) => sum + inc.amount, 0);

        const monthExpenses = expenses
            .filter((exp) => isWithinInterval(parseISO(exp.date), { start: monthStart, end: monthEnd }))
            .reduce((sum, exp) => sum + exp.amount, 0);

        const netSavings = monthIncome - monthExpenses;
        cumulativeAssets += netSavings;

        return {
            month: format(month, 'MMM'),
            savings: netSavings,
            assets: cumulativeAssets
        };
    });

    // Calculate total monthly subscriptions
    const monthlySubscriptions = subscriptions
        .filter((sub) => sub.billing_frequency === 'Monthly')
        .reduce((sum, sub) => sum + sub.amount, 0);

    const yearlySubscriptions = subscriptions
        .filter((sub) => sub.billing_frequency === 'Yearly')
        .reduce((sum, sub) => sum + sub.amount, 0);

    const totalMonthlySubscriptionCost = monthlySubscriptions + yearlySubscriptions / 12;

    // Calculate current month overview
    const currentMonth = new Date();
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);

    const currentMonthIncome = income
        .filter((inc) => isWithinInterval(parseISO(inc.date), { start: monthStart, end: monthEnd }))
        .reduce((sum, inc) => sum + inc.amount, 0);

    const currentMonthExpenses = expenses
        .filter((exp) => isWithinInterval(parseISO(exp.date), { start: monthStart, end: monthEnd }))
        .reduce((sum, exp) => sum + exp.amount, 0);

    const balance = currentMonthIncome - currentMonthExpenses;

    // Find stale subscriptions
    const staleSubscriptions = subscriptions.filter((sub) =>
        isSubscriptionStale(sub.last_charged_date)
    );

    // Upcoming renewals (next 30 days)
    const upcomingRenewals = subscriptions
        .filter((sub) => {
            const daysUntilRenewal = Math.ceil(
                (new Date(sub.next_billing_date) - new Date()) / (1000 * 60 * 60 * 24)
            );
            return daysUntilRenewal >= 0 && daysUntilRenewal <= 30;
        })
        .sort((a, b) => new Date(a.next_billing_date) - new Date(b.next_billing_date));

    return (
        <div className="space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-8 tracking-tight">
                Dashboard <span className="text-brand-primary">Overview</span>
            </h2>

            {/* Stale Subscriptions Alert */}
            {staleSubscriptions.length > 0 && (
                <div className="alert-warning animate-pulse">
                    <div className="flex items-start">
                        <AlertCircle className="h-6 w-6 text-yellow-500 mr-3 mt-0.5" />
                        <div>
                            <h3 className="font-bold text-lg text-yellow-600">Action Required: Forgotten Subscriptions</h3>
                            <p className="text-yellow-700/80 mt-1">
                                {staleSubscriptions.length} subscription(s) haven't been charged in 60+ days.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="card bg-brand-surface border-brand-primary/20 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/10 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500"></div>
                    <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide">Monthly Income</h3>
                    <p className="text-3xl font-bold mt-2 text-white">₹{currentMonthIncome.toLocaleString()}</p>
                </div>

                <div className="card bg-brand-surface border-red-500/20 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500"></div>
                    <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide">Monthly Expenses</h3>
                    <p className="text-3xl font-bold mt-2 text-white">₹{currentMonthExpenses.toLocaleString()}</p>
                </div>

                <div className={`card bg-brand-surface relative overflow-hidden group ${balance >= 0 ? 'border-brand-primary/20' : 'border-red-500/20'}`}>
                    <div className={`absolute top-0 right-0 w-24 h-24 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500 ${balance >= 0 ? 'bg-brand-primary/10' : 'bg-red-500/10'}`}></div>
                    <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide">Balance</h3>
                    <div className="flex items-center mt-2">
                        <p className={`text-3xl font-bold ${balance >= 0 ? 'text-brand-primary' : 'text-red-400'}`}>
                            ₹{Math.abs(balance).toLocaleString()}
                        </p>
                        {balance >= 0 ? (
                            <TrendingUp className="ml-2 h-6 w-6 text-brand-primary" />
                        ) : (
                            <TrendingDown className="ml-2 h-6 w-6 text-red-400" />
                        )}
                    </div>
                </div>

                <div className="card bg-brand-surface border-purple-500/20 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500"></div>
                    <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide">Monthly Subs</h3>
                    <p className="text-3xl font-bold mt-2 text-white">₹{Math.round(totalMonthlySubscriptionCost).toLocaleString()}</p>
                </div>
            </div>

            {/* NEW: Performance & Assets Graphs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <PerformanceChart data={performanceData} />
                <AssetsChart data={performanceData} />
            </div>

            {/* NEW: Subscription Logos */}
            <SubscriptionLogos subscriptions={subscriptions} />

            {/* Detailed Analytics */}
            <h3 className="text-2xl font-bold text-white mt-12 mb-6">Detailed Analytics</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Expense Breakdown Pie Chart */}
                <div className="card">
                    <h3 className="text-lg font-bold text-white mb-6">Expenses by Category</h3>
                    {expensesByCategory.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={expensesByCategory}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                    stroke="#121212"
                                    strokeWidth={2}
                                >
                                    {expensesByCategory.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={getCategoryColor(entry.name)} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value) => `₹${value.toLocaleString()}`}
                                    contentStyle={{ backgroundColor: '#1E1E1E', border: '1px solid #333', borderRadius: '8px', color: '#fff' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-64 flex items-center justify-center text-gray-500 border border-dashed border-gray-700 rounded-lg">
                            No expense data available
                        </div>
                    )}
                </div>

                {/* Monthly Spending Trends Bar Chart */}
                <div className="card">
                    <h3 className="text-lg font-bold text-white mb-6">Spending History (6 Months)</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={monthlySpending}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                            <XAxis dataKey="month" stroke="#666" tick={{ fill: '#999' }} axisLine={false} tickLine={false} />
                            <YAxis stroke="#666" tick={{ fill: '#999' }} axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value / 1000}k`} />
                            <Tooltip
                                formatter={(value) => `₹${value.toLocaleString()}`}
                                contentStyle={{ backgroundColor: '#1E1E1E', border: '1px solid #333', borderRadius: '8px', color: '#fff' }}
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                            />
                            <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                                {monthlySpending.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index === monthlySpending.length - 1 ? '#BFF549' : '#60a5fa'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Upcoming Renewals */}
            <div className="card bg-brand-surface border border-white/5">
                <div className="flex items-center mb-6">
                    <Calendar className="h-6 w-6 text-brand-primary mr-3" />
                    <h3 className="text-xl font-bold text-white">Upcoming Renewals</h3>
                </div>
                {upcomingRenewals.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {upcomingRenewals.map((sub) => {
                            const daysUntil = Math.ceil(
                                (new Date(sub.next_billing_date) - new Date()) / (1000 * 60 * 60 * 24)
                            );
                            return (
                                <div key={sub.id} className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5 hover:border-brand-primary/30 transition-all">
                                    <div>
                                        <p className="font-bold text-white">{sub.name}</p>
                                        <p className="text-sm text-gray-400 mt-1">
                                            {format(parseISO(sub.next_billing_date), 'MMM dd')} <span className="text-brand-primary">•</span> In {daysUntil} days
                                        </p>
                                    </div>
                                    <p className="text-lg font-bold text-white">₹{sub.amount.toLocaleString()}</p>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-8 bg-white/5 rounded-xl">No upcoming renewals in the next 30 days</p>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
