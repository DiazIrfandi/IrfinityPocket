import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { Search, ArrowUpRight, ArrowDownRight, Trash2, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { AppState, TransactionType } from '../types';
import { formatIDR, formatDate } from '../utils';

interface Props {
    state: AppState;
    onDeleteTransaction: (id: string) => void;
}

type SortOption = 'newest' | 'oldest' | 'highest' | 'lowest';

export const TransactionsView: React.FC<Props> = ({ state, onDeleteTransaction }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState<TransactionType | 'ALL'>('ALL');
    const [selectedPocket, setSelectedPocket] = useState<string>('ALL');
    const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
    const [sortBy, setSortBy] = useState<SortOption>('newest');
    const [showFilters, setShowFilters] = useState(false);

    // Extract unique categories from all transactions
    const categories = useMemo(() => {
        const set = new Set<string>();
        state.transactions.forEach(tx => {
            if (tx.category) set.add(tx.category);
        });
        return Array.from(set).sort();
    }, [state.transactions]);

    // Filter and Sort Transactions
    const filteredTransactions = useMemo(() => {
        return state.transactions
            .filter(tx => {
                // Search query filter (matches category or note)
                const matchesSearch = 
                    tx.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    tx.note.toLowerCase().includes(searchQuery.toLowerCase());

                // Type filter
                const matchesType = selectedType === 'ALL' || tx.type === selectedType;

                // Pocket filter (checks source pocket, or destination pocket for transfers/incomes)
                const matchesPocket = 
                    selectedPocket === 'ALL' || 
                    tx.pocketId === selectedPocket || 
                    tx.toPocketId === selectedPocket;

                // Category filter
                const matchesCategory = selectedCategory === 'ALL' || tx.category === selectedCategory;

                return matchesSearch && matchesType && matchesPocket && matchesCategory;
            })
            .sort((a, b) => {
                if (sortBy === 'newest') return b.date - a.date;
                if (sortBy === 'oldest') return a.date - b.date;
                if (sortBy === 'highest') return b.amount - a.amount;
                if (sortBy === 'lowest') return a.amount - b.amount;
                return 0;
            });
    }, [state.transactions, searchQuery, selectedType, selectedPocket, selectedCategory, sortBy]);

    const handleDelete = (id: string, category: string, amount: number) => {
        if (confirm(`Are you sure you want to delete the transaction "${category}" of ${formatIDR(amount)}?`)) {
            onDeleteTransaction(id);
        }
    };

    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.05 }
        }
    };

    const itemVariants: Variants = {
        hidden: { opacity: 0, y: 15 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 pb-24 md:pb-8"
        >
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-1">Transaction History</h1>
                <p className="text-gray-500">
                    Showing {filteredTransactions.length} of {state.transactions.length} transactions
                </p>
            </div>

            {/* Search & Filter Controls */}
            <div className="bg-white rounded-3xl p-4 md:p-6 shadow-sm border border-gray-100 space-y-4">
                <div className="flex flex-col md:flex-row gap-3">
                    {/* Search bar */}
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by category or note..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 rounded-2xl bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 focus:outline-none transition-all text-gray-900"
                        />
                    </div>
                    {/* Filter toggler & Sort */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-4 py-3 rounded-2xl border transition-all font-semibold active:scale-95 ${
                                showFilters || selectedPocket !== 'ALL' || selectedCategory !== 'ALL'
                                    ? 'bg-gray-900 text-white border-gray-900' 
                                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            <SlidersHorizontal size={18} />
                            <span className="hidden sm:inline">Filters</span>
                        </button>

                        <div className="relative flex items-center bg-gray-50 rounded-2xl px-3 border border-transparent focus-within:bg-white focus-within:border-gray-200 transition-all">
                            <ArrowUpDown size={18} className="text-gray-400 mr-2" />
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as SortOption)}
                                className="bg-transparent pr-4 py-3 font-semibold text-gray-700 focus:outline-none cursor-pointer"
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="highest">Highest Amount</option>
                                <option value="lowest">Lowest Amount</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Filter Pill Tabs (Transaction Types) */}
                <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
                    {(['ALL', 'INCOME', 'EXPENSE', 'TRANSFER'] as const).map(type => (
                        <button
                            key={type}
                            onClick={() => setSelectedType(type)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all shrink-0 active:scale-95 ${
                                selectedType === type
                                    ? 'bg-gray-900 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            {type === 'ALL' ? 'All Types' : type.charAt(0) + type.slice(1).toLowerCase()}
                        </button>
                    ))}
                </div>

                {/* Collapsible Advanced Filters */}
                <AnimatePresence>
                    {(showFilters || selectedPocket !== 'ALL' || selectedCategory !== 'ALL') && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                                {/* Pocket Filter */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Filter by Pocket</label>
                                    <select
                                        value={selectedPocket}
                                        onChange={(e) => setSelectedPocket(e.target.value)}
                                        className="w-full bg-gray-50 border border-transparent rounded-2xl px-4 py-3 text-gray-700 font-semibold focus:bg-white focus:border-gray-200 focus:outline-none cursor-pointer transition-all"
                                    >
                                        <option value="ALL">All Pockets</option>
                                        {state.pockets.map(p => (
                                            <option key={p.id} value={p.id}>
                                                {p.name} ({p.type === 'SAVINGS' ? 'Goal' : 'Wallet'})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Category Filter */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Filter by Category</label>
                                    <select
                                        value={selectedCategory}
                                        onChange={(e) => setSelectedCategory(e.target.value)}
                                        className="w-full bg-gray-50 border border-transparent rounded-2xl px-4 py-3 text-gray-700 font-semibold focus:bg-white focus:border-gray-200 focus:outline-none cursor-pointer transition-all"
                                    >
                                        <option value="ALL">All Categories</option>
                                        {categories.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Reset filter button */}
                            {(selectedPocket !== 'ALL' || selectedCategory !== 'ALL' || searchQuery !== '' || selectedType !== 'ALL') && (
                                <div className="flex justify-end pt-4">
                                    <button
                                        onClick={() => {
                                            setSearchQuery('');
                                            setSelectedType('ALL');
                                            setSelectedPocket('ALL');
                                            setSelectedCategory('ALL');
                                            setSortBy('newest');
                                        }}
                                        className="text-sm font-semibold text-rose-500 hover:text-rose-600 transition-colors"
                                    >
                                        Clear All Filters
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Transactions List */}
            <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden"
            >
                {filteredTransactions.length === 0 ? (
                    <div className="p-12 text-center text-gray-500 space-y-2">
                        <p className="text-lg font-bold">No transactions found</p>
                        <p className="text-sm">Try adjusting your search queries or filter parameters.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-50">
                        {filteredTransactions.map(tx => {
                            const sourcePocket = state.pockets.find(p => p.id === tx.pocketId);
                            const toPocket = tx.toPocketId ? state.pockets.find(p => p.id === tx.toPocketId) : null;
                            
                            const isIncome = tx.type === 'INCOME';
                            const isTransfer = tx.type === 'TRANSFER';

                            return (
                                <motion.div 
                                    key={tx.id}
                                    variants={itemVariants}
                                    className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors group"
                                >
                                    <div className="flex items-center gap-4 flex-1 min-w-0">
                                        {/* Icon wrapper */}
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                                            isTransfer ? 'bg-blue-100 text-blue-600' :
                                            isIncome ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                                        }`}>
                                            {isTransfer ? (
                                                <ArrowUpRight size={24} className="rotate-45" />
                                            ) : isIncome ? (
                                                <ArrowDownRight size={24} />
                                            ) : (
                                                <ArrowUpRight size={24} />
                                            )}
                                        </div>

                                        {/* Description */}
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <p className="font-semibold text-gray-900 truncate">{tx.category}</p>
                                                {/* Badge */}
                                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0 ${
                                                    isTransfer ? 'bg-blue-50 text-blue-700' :
                                                    isIncome ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                                }`}>
                                                    {tx.type}
                                                </span>
                                            </div>

                                            {/* Date, Pocket & Note info */}
                                            <p className="text-sm text-gray-500 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                                                <span className="font-medium text-gray-700">
                                                    {isTransfer && toPocket 
                                                        ? `${sourcePocket?.name} ➔ ${toPocket.name}` 
                                                        : sourcePocket?.name
                                                    }
                                                </span>
                                                <span>•</span>
                                                <span>{formatDate(tx.date)}</span>
                                                {tx.note && (
                                                    <>
                                                        <span>•</span>
                                                        <span className="italic truncate max-w-[150px] sm:max-w-[300px]">"{tx.note}"</span>
                                                    </>
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action button & Amount */}
                                    <div className="flex items-center gap-4 shrink-0">
                                        <div className={`font-bold text-right ${
                                            isTransfer ? 'text-gray-900' :
                                            isIncome ? 'text-emerald-600' : 'text-gray-900'
                                        }`}>
                                            {isIncome ? '+' : '-'}{formatIDR(tx.amount)}
                                        </div>

                                        {/* Delete button (only visible on hover on desktop, or visible on mobile) */}
                                        <button
                                            onClick={() => handleDelete(tx.id, tx.category, tx.amount)}
                                            className="text-gray-400 hover:text-rose-600 p-2 rounded-xl hover:bg-rose-50 transition-all active:scale-90 opacity-0 group-hover:opacity-100 focus:opacity-100"
                                            title="Delete Transaction"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </motion.div>
        </motion.div>
    );
};
