import { useState } from 'react';
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { Plus, Edit2, Trash2, DollarSign } from 'lucide-react';

const IncomeTracker = ({ income, onAdd, onUpdate, onDelete }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [dateFilter, setDateFilter] = useState({
        start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
        end: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
    });
    const [formData, setFormData] = useState({
        source: '',
        amount: '',
        date: format(new Date(), 'yyyy-MM-dd'),
    });

    const handleSubmit = (e) => {
        e.preventDefault();

        const incomeData = {
            ...formData,
            amount: parseFloat(formData.amount),
        };

        if (editingId) {
            onUpdate(editingId, incomeData);
            setEditingId(null);
        } else {
            onAdd(incomeData);
            setIsAdding(false);
        }

        // Reset form
        setFormData({
            source: '',
            amount: '',
            date: format(new Date(), 'yyyy-MM-dd'),
        });
    };

    const handleEdit = (incomeEntry) => {
        setFormData({
            source: incomeEntry.source,
            amount: incomeEntry.amount.toString(),
            date: incomeEntry.date,
        });
        setEditingId(incomeEntry.id);
        setIsAdding(true);
    };

    const handleCancel = () => {
        setIsAdding(false);
        setEditingId(null);
        setFormData({
            source: '',
            amount: '',
            date: format(new Date(), 'yyyy-MM-dd'),
        });
    };

    // Filter income by date range
    const filteredIncome = income.filter((inc) => {
        const incomeDate = parseISO(inc.date);
        return isWithinInterval(incomeDate, {
            start: parseISO(dateFilter.start),
            end: parseISO(dateFilter.end),
        });
    });

    // Calculate total income
    const totalIncome = filteredIncome.reduce((sum, inc) => sum + inc.amount, 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white">Income</h2>
                    <p className="text-gray-400 mt-1">
                        Total Income: <span className="font-bold text-brand-primary">₹{totalIncome.toLocaleString()}</span>
                    </p>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="btn-success flex items-center justify-center text-green-900 font-bold bg-green-400 hover:bg-green-300 border-none shadow-[0_0_15px_rgba(74,222,128,0.3)]"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    Add Income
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

            {/* Add/Edit Form */}
            {isAdding && (
                <div className="bg-brand-surface border border-green-500/20 rounded-xl p-6 shadow-[0_0_30px_rgba(74,222,128,0.05)]">
                    <h3 className="text-xl font-bold text-white mb-6">
                        {editingId ? 'Edit Income' : 'Add New Income'}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                    Source *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.source}
                                    onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                                    className="input-field"
                                    placeholder="e.g., Salary, Freelance"
                                />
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
                            <button type="submit" className="btn-success font-bold text-green-900 bg-green-400 hover:bg-green-300 border-none">
                                {editingId ? 'Update' : 'Add'} Income
                            </button>
                            <button type="button" onClick={handleCancel} className="btn-secondary">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Income Table */}
            <div className="card">
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Source</th>
                                <th>Amount</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredIncome.length > 0 ? (
                                filteredIncome
                                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                                    .map((inc) => (
                                        <tr key={inc.id}>
                                            <td>
                                                <div className="flex items-center">
                                                    <div className="p-2 rounded-full bg-green-500/10 mr-3">
                                                        <DollarSign className="h-4 w-4 text-green-400" />
                                                    </div>
                                                    <span className="font-medium text-white">{inc.source}</span>
                                                </div>
                                            </td>
                                            <td className="font-bold text-green-400">₹{inc.amount.toLocaleString()}</td>
                                            <td className="text-gray-400">{format(parseISO(inc.date), 'MMM dd, yyyy')}</td>
                                            <td>
                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={() => handleEdit(inc)}
                                                        className="text-gray-400 hover:text-white transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (window.confirm(`Delete income from ${inc.source}?`)) {
                                                                onDelete(inc.id);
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
                                    <td colSpan="4" className="text-center text-gray-500 py-12">
                                        No income entries for selected date range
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

export default IncomeTracker;
