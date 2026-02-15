import { SAMPLE_SUBSCRIPTIONS, SAMPLE_INCOME, SAMPLE_EXPENSES } from '../data/sampleData';

const STORAGE_KEYS = {
    SUBSCRIPTIONS: 'finance_subscriptions',
    INCOME: 'finance_income',
    EXPENSES: 'finance_expenses',
    INITIALIZED: 'finance_initialized',
};

// Initialize storage with sample data if empty or stale
export const initializeStorage = () => {
    const subscriptions = localStorage.getItem(STORAGE_KEYS.SUBSCRIPTIONS);
    const income = localStorage.getItem(STORAGE_KEYS.INCOME);
    const expenses = localStorage.getItem(STORAGE_KEYS.EXPENSES);

    let shouldReset = false;

    // Check if data exists
    if (!subscriptions || !income || !expenses) {
        shouldReset = true;
    } else {
        // Check if data is "stale" (old sample data without history/domains)
        try {
            const parsedSubs = JSON.parse(subscriptions);
            const parsedIncome = JSON.parse(income);

            // Heuristic: If first sub has no domain OR income has < 5 entries (old sample had 4), reset.
            // The new sample has 12+ months of income.
            if (parsedSubs.length > 0 && !parsedSubs[0].domain) {
                shouldReset = true;
            }
            if (parsedIncome.length < 5) {
                shouldReset = true;
            }
        } catch (e) {
            shouldReset = true;
        }
    }

    if (shouldReset) {
        localStorage.setItem(STORAGE_KEYS.SUBSCRIPTIONS, JSON.stringify(SAMPLE_SUBSCRIPTIONS));
        localStorage.setItem(STORAGE_KEYS.INCOME, JSON.stringify(SAMPLE_INCOME));
        localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(SAMPLE_EXPENSES));
        localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true'); // Mark as initialized after reset
        console.log('Storage initialized with new sample data (History + Domains)');
    }
};

// Generic CRUD operations
const getItems = (key) => {
    const items = localStorage.getItem(key);
    return items ? JSON.parse(items) : [];
};

const setItems = (key, items) => {
    localStorage.setItem(key, JSON.stringify(items));
};

// Subscriptions
export const getSubscriptions = () => getItems(STORAGE_KEYS.SUBSCRIPTIONS);

export const addSubscription = (subscription) => {
    const subscriptions = getSubscriptions();
    const newSubscription = {
        ...subscription,
        id: Date.now().toString(),
    };
    subscriptions.push(newSubscription);
    setItems(STORAGE_KEYS.SUBSCRIPTIONS, subscriptions);
    return newSubscription;
};

export const updateSubscription = (id, updatedData) => {
    const subscriptions = getSubscriptions();
    const index = subscriptions.findIndex((sub) => sub.id === id);
    if (index !== -1) {
        subscriptions[index] = { ...subscriptions[index], ...updatedData };
        setItems(STORAGE_KEYS.SUBSCRIPTIONS, subscriptions);
        return subscriptions[index];
    }
    return null;
};

export const deleteSubscription = (id) => {
    const subscriptions = getSubscriptions();
    const filtered = subscriptions.filter((sub) => sub.id !== id);
    setItems(STORAGE_KEYS.SUBSCRIPTIONS, filtered);
};

// Income
export const getIncome = () => getItems(STORAGE_KEYS.INCOME);

export const addIncome = (income) => {
    const incomes = getIncome();
    const newIncome = {
        ...income,
        id: Date.now().toString(),
    };
    incomes.push(newIncome);
    setItems(STORAGE_KEYS.INCOME, incomes);
    return newIncome;
};

export const updateIncome = (id, updatedData) => {
    const incomes = getIncome();
    const index = incomes.findIndex((inc) => inc.id === id);
    if (index !== -1) {
        incomes[index] = { ...incomes[index], ...updatedData };
        setItems(STORAGE_KEYS.INCOME, incomes);
        return incomes[index];
    }
    return null;
};

export const deleteIncome = (id) => {
    const incomes = getIncome();
    const filtered = incomes.filter((inc) => inc.id !== id);
    setItems(STORAGE_KEYS.INCOME, filtered);
};

// Expenses
export const getExpenses = () => getItems(STORAGE_KEYS.EXPENSES);

export const addExpense = (expense) => {
    const expenses = getExpenses();
    const newExpense = {
        ...expense,
        id: Date.now().toString(),
    };
    expenses.push(newExpense);
    setItems(STORAGE_KEYS.EXPENSES, expenses);
    return newExpense;
};

export const updateExpense = (id, updatedData) => {
    const expenses = getExpenses();
    const index = expenses.findIndex((exp) => exp.id === id);
    if (index !== -1) {
        expenses[index] = { ...expenses[index], ...updatedData };
        setItems(STORAGE_KEYS.EXPENSES, expenses);
        return expenses[index];
    }
    return null;
};

export const deleteExpense = (id) => {
    const expenses = getExpenses();
    const filtered = expenses.filter((exp) => exp.id !== id);
    setItems(STORAGE_KEYS.EXPENSES, filtered);
};

// Export all data to CSV
export const exportToCSV = () => {
    const subscriptions = getSubscriptions();
    const income = getIncome();
    const expenses = getExpenses();

    // Create CSV content
    let csv = 'Type,Name/Source/Category,Description,Amount,Date,Frequency,Next Billing\n';

    // Add subscriptions
    subscriptions.forEach((sub) => {
        csv += `Subscription,"${sub.name}",,"${sub.amount}","${sub.last_charged_date}","${sub.billing_frequency}","${sub.next_billing_date}"\n`;
    });

    // Add income
    income.forEach((inc) => {
        csv += `Income,"${inc.source}",,"${inc.amount}","${inc.date}",,\n`;
    });

    // Add expenses
    expenses.forEach((exp) => {
        csv += `Expense,"${exp.category}","${exp.description}","${exp.amount}","${exp.date}",,\n`;
    });

    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finance-data-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
};
