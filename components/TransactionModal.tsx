import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowUpCircle, ArrowDownCircle, ArrowRightLeft } from 'lucide-react';
import { Pocket, TransactionType } from '../types';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    pockets: Pocket[];
    onAdd: (tx: any) => void;
}

export const TransactionModal: React.FC<Props> = ({ isOpen, onClose, pockets, onAdd }) => {
    const [type, setType] = useState<TransactionType>('EXPENSE');
    const [amount, setAmount] = useState('');
    const [pocketId, setPocketId] = useState(pockets[0]?.id || '');
    const [toPocketId, setToPocketId] = useState('');
    const [category, setCategory] = useState('');
    const [note, setNote] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount || !pocketId || (type === 'TRANSFER' && !toPocketId)) return;

        onAdd({
            type,
            amount: Number(amount),
            pocketId,
            toPocketId: type === 'TRANSFER' ? toPocketId : undefined,
            category: type === 'TRANSFER' ? 'Transfer' : category || 'General',
            note
        });
        
        // Reset and close
        setAmount('');
        setCategory('');
        setNote('');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
                >
                    <div className="flex justify-between items-center p-6 border-b border-gray-100">
                        <h2 className="text-xl font-semibold text-gray-800">New Transaction</h2>
                        <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-6">
                        {/* Type Selector */}
                        <div className="flex p-1 bg-gray-100 rounded-2xl">
                            {(['EXPENSE', 'INCOME', 'TRANSFER'] as TransactionType[]).map((t) => (
                                <button
                                    key={t}
                                    type="button"
                                    onClick={() => setType(t)}
                                    className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                                        type === t 
                                            ? 'bg-white text-gray-900 shadow-sm' 
                                            : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                >
                                    {t === 'EXPENSE' && <ArrowDownCircle size={16} className={type === t ? 'text-rose-500' : ''} />}
                                    {t === 'INCOME' && <ArrowUpCircle size={16} className={type === t ? 'text-emerald-500' : ''} />}
                                    {t === 'TRANSFER' && <ArrowRightLeft size={16} className={type === t ? 'text-blue-500' : ''} />}
                                    {t.charAt(0) + t.slice(1).toLowerCase()}
                                </button>
                            ))}
                        </div>

                        {/* Amount */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Amount (IDR)</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">Rp</span>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none text-lg font-semibold"
                                    placeholder="0"
                                />
                            </div>
                        </div>

                        {/* Pockets */}
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    {type === 'INCOME' ? 'To Pocket' : 'From Pocket'}
                                </label>
                                <select
                                    required
                                    value={pocketId}
                                    onChange={(e) => setPocketId(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none appearance-none"
                                >
                                    {pockets.map(p => (
                                        <option key={p.id} value={p.id}>{p.name} ({p.type === 'SAVINGS' ? 'Goal' : 'Regular'})</option>
                                    ))}
                                </select>
                            </div>

                            {type === 'TRANSFER' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">To Pocket</label>
                                    <select
                                        required
                                        value={toPocketId}
                                        onChange={(e) => setToPocketId(e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none appearance-none"
                                    >
                                        <option value="">Select destination...</option>
                                        {pockets.filter(p => p.id !== pocketId).map(p => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>

                        {/* Category & Note */}
                        {type !== 'TRANSFER' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                                <input
                                    type="text"
                                    required
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none"
                                    placeholder="e.g. Food, Salary, Transport"
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Note (Optional)</label>
                            <input
                                type="text"
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none"
                                placeholder="What was this for?"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-4 bg-gray-900 hover:bg-gray-800 text-white rounded-2xl font-semibold transition-colors shadow-lg shadow-gray-900/20"
                        >
                            Save Transaction
                        </button>
                    </form>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
