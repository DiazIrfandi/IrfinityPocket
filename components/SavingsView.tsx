import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Target } from 'lucide-react';
import { AppState } from '../types';
import { formatIDR } from '../utils';
import { DynamicIcon } from './Icons';

interface Props {
    state: AppState;
    onAddGoal: () => void;
}

export const SavingsView: React.FC<Props> = ({ state, onAddGoal }) => {
    const savingsGoals = state.pockets.filter(p => p.type === 'SAVINGS');
    const totalSaved = savingsGoals.reduce((sum, p) => sum + p.balance, 0);

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 pb-24 md:pb-8"
        >
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-1">Savings Goals</h1>
                    <p className="text-gray-500">Total Saved: <span className="font-semibold text-emerald-600">{formatIDR(totalSaved)}</span></p>
                </div>
                <button 
                    onClick={onAddGoal}
                    className="w-12 h-12 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 transition-all active:scale-95"
                >
                    <Plus size={24} />
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {savingsGoals.map((goal, i) => {
                    const progress = Math.min(100, Math.max(0, (goal.balance / (goal.targetAmount || 1)) * 100));
                    const isCompleted = progress >= 100;

                    return (
                        <motion.div 
                            key={goal.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden"
                        >
                            {isCompleted && (
                                <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl z-10">
                                    COMPLETED
                                </div>
                            )}
                            <div className="flex items-center gap-4 mb-6">
                                <div className={`w-14 h-14 rounded-2xl ${goal.color} text-white flex items-center justify-center shadow-inner shrink-0`}>
                                    <DynamicIcon name={goal.icon} size={28} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-bold text-gray-900 truncate">{goal.name}</h3>
                                    <p className="text-sm text-gray-500">Target: {formatIDR(goal.targetAmount || 0)}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-sm font-medium">
                                    <span className="text-gray-900">{formatIDR(goal.balance)}</span>
                                    <span className="text-gray-500">{progress.toFixed(1)}%</span>
                                </div>
                                <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                                    <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${progress}%` }}
                                        transition={{ duration: 1, ease: "easeOut" }}
                                        className={`h-full rounded-full ${isCompleted ? 'bg-emerald-500' : goal.color}`}
                                    />
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
                
                {savingsGoals.length === 0 && (
                    <div className="col-span-full py-12 flex flex-col items-center justify-center text-gray-400 bg-white rounded-3xl border border-dashed border-gray-200">
                        <Target size={48} className="mb-4 opacity-50" />
                        <p className="text-lg font-medium text-gray-600">No savings goals yet</p>
                        <p className="text-sm">Create one to start tracking your wishes!</p>
                    </div>
                )}
            </div>
        </motion.div>
    );
};
