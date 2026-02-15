import { addMonths, addYears, addWeeks, format, differenceInDays, subMonths, eachMonthOfInterval, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';

// Sample data for initial load
export const SAMPLE_SUBSCRIPTIONS = [
    {
        id: '1',
        name: 'Netflix',
        amount: 649,
        billing_frequency: 'Monthly',
        last_charged_date: '2026-01-15',
        next_billing_date: '2026-02-15',
        domain: 'netflix.com'
    },
    {
        id: '2',
        name: 'Spotify Premium',
        amount: 119,
        billing_frequency: 'Monthly',
        last_charged_date: '2026-02-01',
        next_billing_date: '2026-03-01',
        domain: 'spotify.com'
    },
    {
        id: '3',
        name: 'Amazon Prime',
        amount: 1499,
        billing_frequency: 'Yearly',
        last_charged_date: '2025-06-15',
        next_billing_date: '2026-06-15',
        domain: 'amazon.com'
    },
    {
        id: '4',
        name: 'Adobe Creative Cloud',
        amount: 4340,
        billing_frequency: 'Monthly',
        last_charged_date: '2025-11-10',
        next_billing_date: '2025-12-10',
        domain: 'adobe.com'
    },
    {
        id: '5',
        name: 'Gym Membership',
        amount: 1500,
        billing_frequency: 'Monthly',
        last_charged_date: '2026-02-10',
        next_billing_date: '2026-03-10',
        domain: 'goldgym.com' // Placeholder
    },
    {
        id: '6',
        name: 'ChatGPT Plus',
        amount: 1650,
        billing_frequency: 'Monthly',
        last_charged_date: '2026-02-05',
        next_billing_date: '2026-03-05',
        domain: 'openai.com'
    },
    {
        id: '7',
        name: 'YouTube Premium',
        amount: 129,
        billing_frequency: 'Monthly',
        last_charged_date: '2026-01-20',
        next_billing_date: '2026-02-20',
        domain: 'youtube.com'
    }
];

// Helper to generate historical data
const generateHistory = () => {
    const income = [];
    const expenses = [];
    const months = eachMonthOfInterval({
        start: subMonths(new Date(), 11),
        end: new Date()
    });

    months.forEach((month, index) => {
        const dateStr = format(month, 'yyyy-MM-15');

        // Income: Regular Salary + Occasional Bonus
        income.push({
            id: `inc-${index}-1`,
            source: 'Salary',
            amount: 75000,
            date: format(month, 'yyyy-MM-01')
        });

        if (index % 3 === 0) { // Quarterly bonus/freelance
            income.push({
                id: `inc-${index}-2`,
                source: 'Freelance/Bonus',
                amount: Math.floor(Math.random() * 15000) + 5000,
                date: format(month, 'yyyy-MM-10')
            });
        }

        // Expenses: Varied categories
        const categories = ['Groceries', 'Transport', 'Dining', 'Entertainment', 'Utilities', 'Shopping', 'Healthcare', 'Other'];
        categories.forEach((cat, catIndex) => {
            const amount = Math.floor(Math.random() * 5000) + 500;
            expenses.push({
                id: `exp-${index}-${catIndex}`,
                category: cat,
                description: `${cat} expense`,
                amount: amount,
                date: format(new Date(month.getFullYear(), month.getMonth(), Math.floor(Math.random() * 20) + 1), 'yyyy-MM-dd')
            });
        });
    });

    return { income, expenses };
};

const history = generateHistory();
export const SAMPLE_INCOME = history.income;
export const SAMPLE_EXPENSES = history.expenses;

// Initial Assets (Mock)
export const INITIAL_ASSETS = 150000;

// Calculate next billing date based on frequency
export const calculateNextBillingDate = (lastChargedDate, frequency) => {
    const date = new Date(lastChargedDate);

    switch (frequency) {
        case 'Weekly':
            return format(addWeeks(date, 1), 'yyyy-MM-dd');
        case 'Monthly':
            return format(addMonths(date, 1), 'yyyy-MM-dd');
        case 'Quarterly':
            return format(addMonths(date, 3), 'yyyy-MM-dd');
        case 'Yearly':
            return format(addYears(date, 1), 'yyyy-MM-dd');
        default:
            return format(addMonths(date, 1), 'yyyy-MM-dd');
    }
};

// Check if subscription is stale (not charged in 60+ days)
export const isSubscriptionStale = (lastChargedDate) => {
    const daysSinceCharge = differenceInDays(new Date(), new Date(lastChargedDate));
    return daysSinceCharge >= 60;
};
