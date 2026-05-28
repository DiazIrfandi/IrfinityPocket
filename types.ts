export type PocketType = 'REGULAR' | 'SAVINGS';

export interface Pocket {
    id: string;
    name: string;
    type: PocketType;
    balance: number;
    targetAmount?: number; // Only for SAVINGS
    color: string;
    icon: string;
    createdAt: number;
}

export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER';

export interface Transaction {
    id: string;
    type: TransactionType;
    amount: number;
    pocketId: string; // Source pocket for expense, destination for income
    toPocketId?: string; // For transfers
    category: string;
    note: string;
    date: number;
}

export interface AppState {
    pockets: Pocket[];
    transactions: Transaction[];
}
