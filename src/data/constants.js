// Expense categories with vibrant neon colors for Dark Mode
export const EXPENSE_CATEGORIES = {
    GROCERIES: { name: 'Groceries', color: '#34d399', icon: '🛒' }, // emerald-400
    TRANSPORT: { name: 'Transport', color: '#60a5fa', icon: '🚗' }, // blue-400
    DINING: { name: 'Dining', color: '#fb923c', icon: '🍽️' },    // orange-400
    ENTERTAINMENT: { name: 'Entertainment', color: '#c084fc', icon: '🎬' }, // purple-400
    UTILITIES: { name: 'Utilities', color: '#22d3ee', icon: '💡' }, // cyan-400
    SHOPPING: { name: 'Shopping', color: '#f472b6', icon: '🛍️' },  // pink-400
    HEALTHCARE: { name: 'Healthcare', color: '#f87171', icon: '⚕️' }, // red-400
    OTHER: { name: 'Other', color: '#9ca3af', icon: '📦' },     // gray-400
};

export const BILLING_FREQUENCIES = {
    MONTHLY: 'Monthly',
    YEARLY: 'Yearly',
    QUARTERLY: 'Quarterly',
    WEEKLY: 'Weekly',
};

// Get category color by name
export const getCategoryColor = (categoryName) => {
    const category = Object.values(EXPENSE_CATEGORIES).find(
        (cat) => cat.name === categoryName
    );
    return category ? category.color : EXPENSE_CATEGORIES.OTHER.color;
};

// Get all category names
export const getCategoryNames = () => {
    return Object.values(EXPENSE_CATEGORIES).map((cat) => cat.name);
};
