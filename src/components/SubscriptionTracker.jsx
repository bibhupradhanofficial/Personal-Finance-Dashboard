import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { Plus, Edit2, Trash2, Search, AlertTriangle } from 'lucide-react';
import { BILLING_FREQUENCIES } from '../data/constants';
import { isSubscriptionStale, calculateNextBillingDate } from '../data/sampleData';

const SubscriptionTracker = ({ subscriptions, onAdd, onUpdate, onDelete }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        amount: '',
        billing_frequency: 'Monthly',
        last_charged_date: format(new Date(), 'yyyy-MM-dd'),
        next_billing_date: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();

        // Calculate next billing date if not provided
        const nextBillingDate = formData.next_billing_date ||
            calculateNextBillingDate(formData.last_charged_date, formData.billing_frequency);

        const subscriptionData = {
            ...formData,
            amount: parseFloat(formData.amount),
            next_billing_date: nextBillingDate,
        };

        if (editingId) {
            onUpdate(editingId, subscriptionData);
            setEditingId(null);
        } else {
            onAdd(subscriptionData);
            setIsAdding(false);
        }

        // Reset form
        setFormData({
            name: '',
            amount: '',
            billing_frequency: 'Monthly',
            last_charged_date: format(new Date(), 'yyyy-MM-dd'),
            next_billing_date: '',
        });
    };

    const handleEdit = (subscription) => {
        setFormData({
            name: subscription.name,
            amount: subscription.amount.toString(),
            billing_frequency: subscription.billing_frequency,
            last_charged_date: subscription.last_charged_date,
            next_billing_date: subscription.next_billing_date,
        });
        setEditingId(subscription.id);
        setIsAdding(true);
    };

    const handleCancel = () => {
        setIsAdding(false);
        setEditingId(null);
        setFormData({
            name: '',
            amount: '',
            billing_frequency: 'Monthly',
            last_charged_date: format(new Date(), 'yyyy-MM-dd'),
            next_billing_date: '',
        });
    };

    // Filter subscriptions by search term
    const filteredSubscriptions = subscriptions.filter((sub) =>
        sub.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Calculate total monthly cost
    const totalMonthlyCost = subscriptions.reduce((sum, sub) => {
        if (sub.billing_frequency === 'Monthly') return sum + sub.amount;
        if (sub.billing_frequency === 'Yearly') return sum + sub.amount / 12;
        if (sub.billing_frequency === 'Quarterly') return sum + sub.amount / 3;
        if (sub.billing_frequency === 'Weekly') return sum + sub.amount * 4;
        return sum;
    }, 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white">Subscriptions</h2>
                    <p className="text-gray-400 mt-1">
                        Monthly Cost: <span className="font-bold text-brand-primary">₹{Math.round(totalMonthlyCost).toLocaleString()}</span>
                    </p>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="btn-primary flex items-center justify-center"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    Add Subscription
                </button>
            </div>

            {/* Search Bar */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                <input
                    type="text"
                    placeholder="Search subscriptions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-field pl-12"
                />
            </div>

            {/* Add/Edit Form */}
            {isAdding && (
                <div className="bg-brand-surface border border-brand-primary/20 rounded-xl p-6 shadow-[0_0_30px_rgba(191,245,73,0.05)]">
                    <h3 className="text-xl font-bold text-white mb-6">
                        {editingId ? 'Edit Subscription' : 'Add New Subscription'}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                    Subscription Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="input-field"
                                    placeholder="e.g., Netflix"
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
                                    Billing Frequency *
                                </label>
                                <select
                                    required
                                    value={formData.billing_frequency}
                                    onChange={(e) => setFormData({ ...formData, billing_frequency: e.target.value })}
                                    className="input-field appearance-none"
                                >
                                    {Object.values(BILLING_FREQUENCIES).map((freq) => (
                                        <option key={freq} value={freq} className="bg-brand-surface text-white">
                                            {freq}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                    Last Charged Date *
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={formData.last_charged_date}
                                    onChange={(e) => setFormData({ ...formData, last_charged_date: e.target.value })}
                                    className="input-field [color-scheme:dark]"
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 pt-2">
                            <button type="submit" className="btn-primary">
                                {editingId ? 'Update' : 'Add'} Subscription
                            </button>
                            <button type="button" onClick={handleCancel} className="btn-secondary">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Subscriptions Table */}
            <div className="card">
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Amount</th>
                                <th>Frequency</th>
                                <th>Last Charged</th>
                                <th>Next Billing</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSubscriptions.length > 0 ? (
                                filteredSubscriptions.map((sub) => {
                                    const isStale = isSubscriptionStale(sub.last_charged_date);
                                    return (
                                        <tr key={sub.id} className={isStale ? 'bg-yellow-500/10' : ''}>
                                            <td>
                                                <div className="flex items-center">
                                                    {isStale && (
                                                        <AlertTriangle className="h-4 w-4 text-yellow-500 mr-3" title="Not charged in 60+ days" />
                                                    )}
                                                    <span className={`font-medium ${isStale ? 'text-yellow-200' : 'text-white'}`}>
                                                        {sub.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="font-bold text-white">₹{sub.amount.toLocaleString()}</td>
                                            <td>
                                                <span className="px-3 py-1 bg-white/10 text-gray-300 rounded-full text-xs font-medium border border-white/5">
                                                    {sub.billing_frequency}
                                                </span>
                                            </td>
                                            <td className="text-gray-400">{format(parseISO(sub.last_charged_date), 'MMM dd, yyyy')}</td>
                                            <td className="text-brand-primary">{format(parseISO(sub.next_billing_date), 'MMM dd, yyyy')}</td>
                                            <td>
                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={() => handleEdit(sub)}
                                                        className="text-gray-400 hover:text-white transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (window.confirm(`Delete ${sub.name}?`)) {
                                                                onDelete(sub.id);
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
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="6" className="text-center text-gray-500 py-12">
                                        {searchTerm ? 'No subscriptions found matching your search' : 'No subscriptions added yet. Click "Add Subscription" to start tracking.'}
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

export default SubscriptionTracker;
