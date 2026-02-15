import { useState } from 'react';
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { EXPENSE_CATEGORIES, getCategoryNames } from '../data/constants';

const ExpenseTracker = ({ expenses, onAdd, onUpdate, onDelete }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [dateFilter, setDateFilter] = useState({
        start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
        end: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
    });
    const [formData, setFormData] = useState({
        category: 'Groceries',
        description: '',
        amount: '',
        date: format(new Date(), 'yyyy-MM-dd'),
    });

    const handleSubmit = (e) => {
        e.preventDefault();

        const expenseData = {
            ...formData,
            amount: parseFloat(formData.amount),
        };

        if (editingId) {
            onUpdate(editingId, expenseData);
            setEditingId(null);
        } else {
            onAdd(expenseData);
            setIsAdding(false);
        }

        // Reset form
        setFormData({
            category: 'Groceries',
            description: '',
            amount: '',
            date: format(new Date(), 'yyyy-MM-dd'),
        });
    };

    const handleEdit = (expense) => {
        setFormData({
            category: expense.category,
            description: expense.description,
            amount: expense.amount.toString(),
            date: expense.date,
        });
        setEditingId(expense.id);
        setIsAdding(true);
    };

    const handleCancel = () => {
        setIsAdding(false);
        setEditingId(null);
        setFormData({
            category: 'Groceries',
            description: '',
            amount: '',
            date: format(new Date(), 'yyyy-MM-dd'),
        });
    };

    // Filter expenses by date range
    const filteredExpenses = expenses.filter((exp) => {
        const expenseDate = parseISO(exp.date);
        return isWithinInterval(expenseDate, {
            start: parseISO(dateFilter.start),
            end: parseISO(dateFilter.end),
        });
    });

    // Calculate total expenses and category breakdown
    const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    const categoryTotals = filteredExpenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
        return acc;
    }, {});

    // Get category color
    const getCategoryColor = (categoryName) => {
        const category = Object.values(EXPENSE_CATEGORIES).find(
            (cat) => cat.name === categoryName
        );
        return category ? category.color : EXPENSE_CATEGORIES.OTHER.color;
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white">Expenses</h2>
                    <p className="text-gray-400 mt-1">
                        Total Expenses: <span className="font-bold text-red-400">₹{totalExpenses.toLocaleString()}</span>
                    </p>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="btn-danger flex items-center justify-center bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20 font-bold"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    Add Expense
                </button>
            </div>

            {/* Date Filter */}
            <div className="card bg-brand-surface border-white/5">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-4">Filter by Date Range</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs text-gray-500 mb-1">Start Date</label>
                        <input
                            type="date"
                            value={dateFilter.start}
                            onChange={(e) => setDateFilter({ ...dateFilter, start: e.target.value })}
                            className="input-field [color-scheme:dark]"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-gray-500 mb-1">End Date</label>
                        <input
                            type="date"
                            value={dateFilter.end}
                            onChange={(e) => setDateFilter({ ...dateFilter, end: e.target.value })}
                            className="input-field [color-scheme:dark]"
                        />
                    </div>
                </div>
            </div>

            {/* Category Breakdown */}
            {Object.keys(categoryTotals).length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(categoryTotals)
                        .sort((a, b) => b[1] - a[1])
                        .map(([category, total]) => (
                            <div
                                key={category}
                                className="p-4 rounded-xl border border-white/5 bg-brand-surface relative overflow-hidden group hover:border-white/10 transition-all"
                            >
                                <div
                                    className="absolute left-0 top-0 bottom-0 w-1"
                                    style={{ backgroundColor: getCategoryColor(category) }}
                                ></div>
                                <div className="pl-2">
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{category}</p>
                                    <p className="text-lg font-bold" style={{ color: getCategoryColor(category) }}>
                                        ₹{total.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        ))}
                </div>
            )}

            {/* Add/Edit Form */}
            {isAdding && (
                <div className="bg-brand-surface border border-red-500/20 rounded-xl p-6 shadow-[0_0_30px_rgba(248,113,113,0.05)]">
                    <h3 className="text-xl font-bold text-white mb-6">
                        {editingId ? 'Edit Expense' : 'Add New Expense'}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                    Category *
                                </label>
                                <select
                                    required
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="input-field appearance-none"
                                >
                                    {getCategoryNames().map((category) => (
                                        <option key={category} value={category} className="bg-brand-surface text-white">
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                    Amount (₹) *
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    step="0.01"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    className="input-field"
                                    placeholder="0.00"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                    Description
                                </label>
                                <input
                                    type="text"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="input-field"
                                    placeholder="e.g., Weekly groceries"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                    Date *
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    className="input-field [color-scheme:dark]"
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 pt-2">
                            <button type="submit" className="btn-danger hover:bg-red-500/30">
                                {editingId ? 'Update' : 'Add'} Expense
                            </button>
                            <button type="button" onClick={handleCancel} className="btn-secondary">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Expenses Table */}
            <div className="card">
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Category</th>
                                <th>Description</th>
                                <th>Amount</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredExpenses.length > 0 ? (
                                filteredExpenses
                                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                                    .map((exp) => (
                                        <tr key={exp.id}>
                                            <td>
                                                <span
                                                    className="px-3 py-1 rounded-full text-white text-xs font-bold shadow-sm"
                                                    style={{ backgroundColor: `${getCategoryColor(exp.category)}40`, color: getCategoryColor(exp.category), border: `1px solid ${getCategoryColor(exp.category)}60` }}
                                                >
                                                    {exp.category}
                                                </span>
                                            </td>
                                            <td className="text-gray-300">{exp.description || '-'}</td>
                                            <td className="font-bold text-white">₹{exp.amount.toLocaleString()}</td>
                                            <td className="text-gray-400">{format(parseISO(exp.date), 'MMM dd, yyyy')}</td>
                                            <td>
                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={() => handleEdit(exp)}
                                                        className="text-gray-400 hover:text-white transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (window.confirm(`Delete this expense?`)) {
                                                                onDelete(exp.id);
                                                            }
                                                        }}
                                                        className="text-red-400 hover:text-red-300 transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-center text-gray-500 py-12">
                                        No expenses for selected date range
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ExpenseTracker;
