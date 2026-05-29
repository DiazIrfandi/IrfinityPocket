import { useState, useEffect, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from './supabaseClient';
import { Pocket, Transaction, UserProfile } from './types';

interface FinanceStore {
    pockets: Pocket[];
    transactions: Transaction[];
    user: User | null;
    profile: UserProfile | null;
    loading: boolean;
    authError: string | null;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (name: string, username: string, email: string, password: string, phone: string) => Promise<void>;
    signOut: () => Promise<void>;
    addPocket: (pocket: Omit<Pocket, 'id' | 'createdAt' | 'balance'>) => Promise<void>;
    addTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => Promise<void>;
    deleteTransaction: (id: string) => Promise<void>;
}

export function useFinanceStore(): FinanceStore {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [pockets, setPockets] = useState<Pocket[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState<string | null>(null);

    // Helper: fetch user data from Supabase after login
    const fetchUserData = useCallback(async (userId: string) => {
        try {
            // Fetch profile — use maybeSingle() to avoid error when row doesn't exist
            const { data: profileData, error: profileError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .maybeSingle();

            if (profileError) throw profileError;

            // If no profile row found, the user has no complete registration.
            // Sign them out to avoid being stuck in a broken state.
            if (!profileData) {
                console.warn('User has auth session but no profile. Signing out.');
                await supabase.auth.signOut();
                return;
            }

            setProfile(profileData as UserProfile);

            // Fetch pockets
            const { data: pocketsData, error: pocketsError } = await supabase
                .from('pockets')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: true });
            if (pocketsError) throw pocketsError;
            const mappedPockets: Pocket[] = (pocketsData || []).map((p: Record<string, unknown>) => ({
                id: p.id as string,
                name: p.name as string,
                type: p.type as 'REGULAR' | 'SAVINGS',
                balance: p.balance as number,
                targetAmount: p.target_amount as number | undefined,
                color: p.color as string,
                icon: p.icon as string,
                createdAt: p.created_at as number,
            }));
            setPockets(mappedPockets);

            // Fetch transactions
            const { data: txData, error: txError } = await supabase
                .from('transactions')
                .select('*')
                .eq('user_id', userId)
                .order('date', { ascending: false });
            if (txError) throw txError;
            const mappedTx: Transaction[] = (txData || []).map((t: Record<string, unknown>) => ({
                id: t.id as string,
                type: t.type as 'INCOME' | 'EXPENSE' | 'TRANSFER',
                amount: t.amount as number,
                pocketId: t.pocket_id as string,
                toPocketId: t.to_pocket_id as string | undefined,
                category: t.category as string,
                note: t.note as string,
                date: t.date as number,
            }));
            setTransactions(mappedTx);
        } catch (e) {
            console.error('Error fetching user data:', e);
            // On any unexpected error, sign out to reset state cleanly
            await supabase.auth.signOut();
        }
    }, []);

    // Listen to auth state changes
    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            const currentUser = session?.user ?? null;
            setUser(currentUser);
            if (currentUser) {
                fetchUserData(currentUser.id).finally(() => setLoading(false));
            } else {
                setLoading(false);
            }
        });

        // Listen for changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            const currentUser = session?.user ?? null;
            setUser(currentUser);
            if (currentUser) {
                fetchUserData(currentUser.id);
            } else {
                // Logged out — clear state
                setProfile(null);
                setPockets([]);
                setTransactions([]);
            }
        });

        return () => subscription.unsubscribe();
    }, [fetchUserData]);

    const signIn = useCallback(async (email: string, password: string) => {
        setAuthError(null);
        setLoading(true);
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
            setAuthError(error.message);
        }
        setLoading(false);
    }, []);

    const signUp = useCallback(async (name: string, username: string, email: string, password: string, phone: string) => {
        setAuthError(null);
        setLoading(true);
        try {
            // Check if username is already taken
            const { data: existingUser } = await supabase
                .from('profiles')
                .select('username')
                .eq('username', username.toLowerCase())
                .maybeSingle();

            if (existingUser) {
                setAuthError('Username is already taken. Please choose another.');
                setLoading(false);
                return;
            }

            // Register
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        name,
                        username
                    }
                }
            });
            console.log("signup data:", data);
            console.log("signup error:", error);
            if (error) throw error;
            if (!data.user) throw new Error('Registration failed. Please try again.');

            // Insert profile
            const { error: profileError } = await supabase
                .from('profiles')
                .insert({
                    id: data.user.id,
                    name,
                    username: username.toLowerCase(),
                    phone,
                });
            if (profileError) {
                console.error(profileError);
                throw profileError;
            }

        } catch (e: unknown) {
            const message = e instanceof Error ? e.message : 'An unknown error occurred.';
            setAuthError(message);
        }
        setLoading(false);
    }, []);

    const signOut = useCallback(async () => {
        await supabase.auth.signOut();
    }, []);

    const addPocket = useCallback(async (pocket: Omit<Pocket, 'id' | 'createdAt' | 'balance'>) => {
        if (!user) return;
        const newPocket: Pocket = {
            ...pocket,
            id: `pkt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            createdAt: Date.now(),
            balance: 0,
        };

        const { error } = await supabase.from('pockets').insert({
            id: newPocket.id,
            user_id: user.id,
            name: newPocket.name,
            type: newPocket.type,
            balance: newPocket.balance,
            target_amount: newPocket.targetAmount ?? null,
            color: newPocket.color,
            icon: newPocket.icon,
            created_at: newPocket.createdAt,
        });

        if (error) {
            console.error('Error adding pocket:', error);
            return;
        }
        setPockets(prev => [...prev, newPocket]);
    }, [user]);

    const addTransaction = useCallback(async (transaction: Omit<Transaction, 'id' | 'date'>) => {
        if (!user) return;
        const newTx: Transaction = {
            ...transaction,
            id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            date: Date.now(),
        };

        // Insert transaction
        const { error: txError } = await supabase.from('transactions').insert({
            id: newTx.id,
            user_id: user.id,
            type: newTx.type,
            amount: newTx.amount,
            pocket_id: newTx.pocketId,
            to_pocket_id: newTx.toPocketId ?? null,
            category: newTx.category,
            note: newTx.note,
            date: newTx.date,
        });
        if (txError) { console.error('Error adding transaction:', txError); return; }

        // Update pocket balances in DB
        const updatedPockets = pockets.map(p => {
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

        // Persist balance changes
        const pocketsToUpdate = updatedPockets.filter((p, i) => p.balance !== pockets[i].balance);
        await Promise.all(pocketsToUpdate.map(p =>
            supabase.from('pockets').update({ balance: p.balance }).eq('id', p.id)
        ));

        setPockets(updatedPockets);
        setTransactions(prev => [newTx, ...prev]);
    }, [user, pockets]);

    const deleteTransaction = useCallback(async (id: string) => {
        if (!user) return;
        const txToDelete = transactions.find(t => t.id === id);
        if (!txToDelete) return;

        // Revert pocket balances locally first
        const updatedPockets = pockets.map(p => {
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

        // Delete from DB
        await supabase.from('transactions').delete().eq('id', id);

        // Persist balance changes
        const pocketsToUpdate = updatedPockets.filter((p, i) => p.balance !== pockets[i].balance);
        await Promise.all(pocketsToUpdate.map(p =>
            supabase.from('pockets').update({ balance: p.balance }).eq('id', p.id)
        ));

        setPockets(updatedPockets);
        setTransactions(prev => prev.filter(t => t.id !== id));
    }, [user, transactions, pockets]);

    return {
        pockets,
        transactions,
        user,
        profile,
        loading,
        authError,
        signIn,
        signUp,
        signOut,
        addPocket,
        addTransaction,
        deleteTransaction,
    };
}
