import type { User } from '@supabase/supabase-js';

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
    pocketId: string;
    toPocketId?: string; // For transfers
    category: string;
    note: string;
    date: number;
}

export interface UserProfile {
    id: string;
    name: string;
    username: string;
    phone: string;
    created_at: string;
}

export interface AppState {
    pockets: Pocket[];
    transactions: Transaction[];
    user: User | null;
    profile: UserProfile | null;
    loading: boolean;
    authError: string | null;
}
