import { useState, useEffect, useCallback } from 'react';
import { AppState, Pocket, Transaction } from './types';

const STORAGE_KEY = 'irfinity_pocket_data';

const defaultPockets: Pocket[] = [
    { id: 'p1', name: 'Main Wallet', type: 'REGULAR', balance: 5000000, color: 'bg-blue-500', icon: 'Wallet', createdAt: Date.now() },
    { id: 'p2', name: 'Bank BCA', type: 'REGULAR', balance: 15000000, color: 'bg-indigo-600', icon: 'Landmark', createdAt: Date.now() },
    { id: 's1', name: 'Macbook Pro', type: 'SAVINGS', balance: 5000000, targetAmount: 25000000, color: 'bg-emerald-500', icon: 'Laptop', createdAt: Date.now() },
];

const defaultTransactions: Transaction[] = [
    { id: 't1', type: 'INCOME', amount: 20000000, pocketId: 'p2', category: 'Salary', note: 'Monthly Salary', date: Date.now() - 86400000 * 2 },
    { id: 't2', type: 'EXPENSE', amount: 50000, pocketId: 'p1', category: 'Food', note: 'Lunch', date: Date.now() - 86400000 },
];

export function useFinanceStore() {
    const [state, setState] = useState<AppState>(() => {
        let stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            stored = localStorage.getItem('finpocket_data');
        }
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error("Failed to parse stored data", e);
            }
        }
        return { pockets: defaultPockets, transactions: defaultTransactions };
    });

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }, [state]);

    const addPocket = useCallback((pocket: Omit<Pocket, 'id' | 'createdAt' | 'balance'>) => {
        const newPocket: Pocket = {
            ...pocket,
            id: `pkt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            createdAt: Date.now(),
            balance: 0,
        };
        setState(prev => ({ ...prev, pockets: [...prev.pockets, newPocket] }));
    }, []);

    const addTransaction = useCallback((transaction: Omit<Transaction, 'id' | 'date'>) => {
        const newTx: Transaction = {
            ...transaction,
            id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            date: Date.now(),
        };

        setState(prev => {
            const newPockets = prev.pockets.map(p => {
                if (p.id === newTx.pocketId) {
                    if (newTx.type === 'INCOME') return { ...p, balance: p.balance + newTx.amount };
                    if (newTx.type === 'EXPENSE') return { ...p, balance: p.balance - newTx.amount };
                    if (newTx.type === 'TRANSFER') return { ...p, balance: p.balance - newTx.amount };
                }
                if (newTx.type === 'TRANSFER' && p.id === newTx.toPocketId) {
                    return { ...p, balance: p.balance + newTx.amount };
                }
                return p;
            });

            return {
                pockets: newPockets,
                transactions: [newTx, ...prev.transactions],
            };
        });
    }, []);

    const deleteTransaction = useCallback((id: string) => {
        setState(prev => {
            const txToDelete = prev.transactions.find(t => t.id === id);
            if (!txToDelete) return prev;

            // Revert pocket balances
            const newPockets = prev.pockets.map(p => {
                if (p.id === txToDelete.pocketId) {
                    if (txToDelete.type === 'INCOME') return { ...p, balance: p.balance - txToDelete.amount };
                    if (txToDelete.type === 'EXPENSE') return { ...p, balance: p.balance + txToDelete.amount };
                    if (txToDelete.type === 'TRANSFER') return { ...p, balance: p.balance + txToDelete.amount };
                }
                if (txToDelete.type === 'TRANSFER' && p.id === txToDelete.toPocketId) {
                    return { ...p, balance: p.balance - txToDelete.amount };
                }
                return p;
            });

            return {
                pockets: newPockets,
                transactions: prev.transactions.filter(t => t.id !== id),
            };
        });
    }, []);

    return {
        ...state,
        addPocket,
        addTransaction,
        deleteTransaction
    };
}
