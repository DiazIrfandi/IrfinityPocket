import React from 'react';
import { motion, Variants } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight, Wallet, Target, Plus } from 'lucide-react';
import { AppState } from '../types';
import { formatIDR, formatDate } from '../utils';
import { DynamicIcon } from './Icons';

interface Props {
    state: AppState;
    onOpenTransaction: () => void;
}

export const Dashboard: React.FC<Props> = ({ state, onOpenTransaction }) => {
    const totalBalance = state.pockets.reduce((sum, p) => sum + p.balance, 0);
    const regularBalance = state.pockets.filter(p => p.type === 'REGULAR').reduce((sum, p) => sum + p.balance, 0);
    const savingsBalance = state.pockets.filter(p => p.type === 'SAVINGS').reduce((sum, p) => sum + p.balance, 0);

    const recentTransactions = [...state.transactions].sort((a, b) => b.date - a.date).slice(0, 5);

    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants: Variants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
    };

    return (
        <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-8 pb-24 md:pb-8"
        >
            {/* Header & Total Balance */}
            <motion.div variants={itemVariants} className="bg-gray-900 text-white rounded-3xl p-8 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                <div className="relative z-10">
                    <p className="text-gray-400 font-medium mb-2">Total Net Worth</p>
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-8">{formatIDR(totalBalance)}</h1>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-gray-300 mb-1">
                                <Wallet size={16} />
                                <span className="text-sm">Available</span>
                            </div>
                            <p className="text-xl font-semibold">{formatIDR(regularBalance)}</p>
                        </div>
                        <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-gray-300 mb-1">
                                <Target size={16} />
                                <span className="text-sm">Savings</span>
                            </div>
                            <p className="text-xl font-semibold">{formatIDR(savingsBalance)}</p>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div variants={itemVariants} className="flex gap-4">
                <button 
                    onClick={onOpenTransaction}
                    className="flex-1 bg-white hover:bg-gray-50 text-gray-900 p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center gap-2 font-semibold transition-all hover:shadow-md active:scale-95"
                >
                    <Plus size={20} className="text-primary" />
                    Add Transaction
                </button>
            </motion.div>

            {/* Pockets Overview */}
            <motion.div variants={itemVariants}>
                <div className="flex justify-between items-end mb-4">
                    <h2 className="text-xl font-bold text-gray-800">Your Pockets</h2>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar">
                    {state.pockets.map(pocket => (
                        <div key={pocket.id} className="snap-start shrink-0 w-64 bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between h-40">
                            <div className="flex justify-between items-start">
                                <div className={`w-12 h-12 rounded-2xl ${pocket.color} text-white flex items-center justify-center shadow-inner`}>
                                    <DynamicIcon name={pocket.icon} size={24} />
                                </div>
                                <span className="text-xs font-medium px-2 py-1 bg-gray-100 text-gray-600 rounded-lg">
                                    {pocket.type === 'SAVINGS' ? 'Goal' : 'Regular'}
                                </span>
                            </div>
                            <div>
                                <p className="text-gray-500 text-sm font-medium mb-1 truncate">{pocket.name}</p>
                                <p className="text-xl font-bold text-gray-900">{formatIDR(pocket.balance)}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </motion.div>

            {/* Recent Transactions */}
            <motion.div variants={itemVariants}>
                <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h2>
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    {recentTransactions.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">No transactions yet.</div>
                    ) : (
                        <div className="divide-y divide-gray-50">
                            {recentTransactions.map(tx => {
                                const pocket = state.pockets.find(p => p.id === tx.pocketId);
                                const isIncome = tx.type === 'INCOME';
                                const isTransfer = tx.type === 'TRANSFER';
                                
                                return (
                                    <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                                                isTransfer ? 'bg-blue-100 text-blue-600' :
                                                isIncome ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                                            }`}>
                                                {isTransfer ? <ArrowUpRight size={24} className="rotate-45" /> :
                                                 isIncome ? <ArrowDownRight size={24} /> : <ArrowUpRight size={24} />}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900">{tx.category}</p>
                                                <p className="text-sm text-gray-500 flex items-center gap-1">
                                                    <span className="truncate max-w-[100px] inline-block">{pocket?.name}</span>
                                                    <span>•</span>
                                                    <span>{formatDate(tx.date)}</span>
                                                </p>
                                            </div>
                                        </div>
                                        <div className={`font-bold ${
                                            isTransfer ? 'text-gray-900' :
                                            isIncome ? 'text-emerald-600' : 'text-gray-900'
                                        }`}>
                                            {isIncome ? '+' : '-'}{formatIDR(tx.amount)}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
};
