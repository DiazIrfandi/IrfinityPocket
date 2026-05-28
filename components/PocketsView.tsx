import React from 'react';
import { motion } from 'framer-motion';
import { Plus, MoreVertical } from 'lucide-react';
import { AppState } from '../types';
import { formatIDR } from '../utils';
import { DynamicIcon } from './Icons';

interface Props {
    state: AppState;
    onAddPocket: () => void;
}

export const PocketsView: React.FC<Props> = ({ state, onAddPocket }) => {
    const regularPockets = state.pockets.filter(p => p.type === 'REGULAR');
    const totalBalance = regularPockets.reduce((sum, p) => sum + p.balance, 0);

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 pb-24 md:pb-8"
        >
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-1">My Pockets</h1>
                    <p className="text-gray-500">Total Available: <span className="font-semibold text-gray-900">{formatIDR(totalBalance)}</span></p>
                </div>
                <button 
                    onClick={onAddPocket}
                    className="w-12 h-12 bg-gray-900 text-white rounded-2xl flex items-center justify-center shadow-lg hover:bg-gray-800 transition-all active:scale-95"
                >
                    <Plus size={24} />
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {regularPockets.map((pocket, i) => (
                    <motion.div 
                        key={pocket.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group"
                    >
                        <div className="flex justify-between items-start mb-6">
                            <div className={`w-14 h-14 rounded-2xl ${pocket.color} text-white flex items-center justify-center shadow-inner`}>
                                <DynamicIcon name={pocket.icon} size={28} />
                            </div>
                            <button className="text-gray-400 hover:text-gray-600 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <MoreVertical size={20} />
                            </button>
                        </div>
                        <div>
                            <p className="text-gray-500 font-medium mb-1">{pocket.name}</p>
                            <p className="text-2xl font-bold text-gray-900">{formatIDR(pocket.balance)}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
};
