import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wallet, Target } from 'lucide-react';
import { PocketType } from '../types';
import { DynamicIcon, AVAILABLE_ICONS, AVAILABLE_COLORS } from './Icons';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (pocket: any) => void;
}

export const PocketModal: React.FC<Props> = ({ isOpen, onClose, onAdd }) => {
    const [type, setType] = useState<PocketType>('REGULAR');
    const [name, setName] = useState('');
    const [targetAmount, setTargetAmount] = useState('');
    const [selectedIcon, setSelectedIcon] = useState(AVAILABLE_ICONS[0]);
    const [selectedColor, setSelectedColor] = useState(AVAILABLE_COLORS[0]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name) return;

        onAdd({
            name,
            type,
            targetAmount: type === 'SAVINGS' ? Number(targetAmount) : undefined,
            icon: selectedIcon,
            color: selectedColor
        });
        
        setName('');
        setTargetAmount('');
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
                    className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden max-h-[90vh] overflow-y-auto"
                >
                    <div className="flex justify-between items-center p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
                        <h2 className="text-xl font-semibold text-gray-800">Create New Pocket</h2>
                        <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-6">
                        {/* Type Selector */}
                        <div className="flex p-1 bg-gray-100 rounded-2xl">
                            <button
                                type="button"
                                onClick={() => setType('REGULAR')}
                                className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                                    type === 'REGULAR' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                }`}
                            >
                                <Wallet size={18} className={type === 'REGULAR' ? 'text-blue-500' : ''} />
                                Regular Pocket
                            </button>
                            <button
                                type="button"
                                onClick={() => setType('SAVINGS')}
                                className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                                    type === 'SAVINGS' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                }`}
                            >
                                <Target size={18} className={type === 'SAVINGS' ? 'text-emerald-500' : ''} />
                                Savings Goal
                            </button>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Pocket Name</label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none"
                                placeholder={type === 'REGULAR' ? "e.g. Bank BCA, Cash" : "e.g. New Laptop, Vacation"}
                            />
                        </div>

                        {type === 'SAVINGS' && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Target Amount (IDR)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">Rp</span>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={targetAmount}
                                        onChange={(e) => setTargetAmount(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none"
                                        placeholder="0"
                                    />
                                </div>
                            </motion.div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">Select Icon</label>
                            <div className="grid grid-cols-6 gap-3">
                                {AVAILABLE_ICONS.map(icon => (
                                    <button
                                        key={icon}
                                        type="button"
                                        onClick={() => setSelectedIcon(icon)}
                                        className={`p-3 rounded-xl flex items-center justify-center transition-all ${
                                            selectedIcon === icon ? 'bg-gray-900 text-white shadow-md scale-110' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                                        }`}
                                    >
                                        <DynamicIcon name={icon} size={20} />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">Select Color</label>
                            <div className="flex flex-wrap gap-3">
                                {AVAILABLE_COLORS.map(color => (
                                    <button
                                        key={color}
                                        type="button"
                                        onClick={() => setSelectedColor(color)}
                                        className={`w-10 h-10 rounded-full ${color} transition-all ${
                                            selectedColor === color ? 'ring-4 ring-offset-2 ring-gray-300 scale-110' : 'hover:scale-110'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full py-4 bg-gray-900 hover:bg-gray-800 text-white rounded-2xl font-semibold transition-colors shadow-lg shadow-gray-900/20 mt-4"
                        >
                            Create Pocket
                        </button>
                    </form>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
