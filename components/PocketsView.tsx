import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, MoreVertical, AlertTriangle, Loader2 } from 'lucide-react';
import { AppState } from '../types';
import { formatIDR } from '../utils';
import { DynamicIcon } from './Icons';
import { supabase } from '../supabaseClient';

interface Props {
    state: AppState;
    onAddPocket: () => void;
}

export const PocketsView: React.FC<Props> = ({ state, onAddPocket }) => {
    const regularPockets = state.pockets.filter(p => p.type === 'REGULAR');
    const totalBalance = regularPockets.reduce((sum, p) => sum + p.balance, 0);
    const [openMenu, setOpenMenu] = useState<string | null>(null);
    const [deletePocketId, setDeletePocketId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const deletePocket = useCallback(async (id: string) => {
        const { error } = await supabase
            .from("pockets")
            .delete()
            .eq("id", id);

        if (error) {
            throw error;
        }
    }, []);

    useEffect(() => {
        const handleClickOutside = () => {
            setOpenMenu(null);
        };

        document.addEventListener("click", handleClickOutside);

        return () => {
            document.removeEventListener("click", handleClickOutside);
        };
    }, []);

    return (
        <>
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
                                <div className="relative">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setOpenMenu(openMenu === pocket.id ? null : pocket.id);
                                        }}
                                        className="text-gray-400 hover:text-gray-600 p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <MoreVertical size={20} />
                                    </button>

                                    {openMenu === pocket.id && (
                                        <div className="absolute right-0 top-10 w-40 bg-white rounded-xl shadow-lg border border-gray-100 z-50">
                                            <button
                                                onClick={() => {
                                                    setDeletePocketId(pocket.id);
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-3 text-left text-red-500 hover:bg-red-50 rounded-xl"
                                            >
                                                Delete Pocket
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div>
                                <p className="text-gray-500 font-medium mb-1">{pocket.name}</p>
                                <p className="text-2xl font-bold text-gray-900">{formatIDR(pocket.balance)}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
            <AnimatePresence>
                {deletePocketId && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/40 z-50"
                            onClick={() => setDeletePocketId(null)}
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="fixed inset-0 flex items-center justify-center z-50 p-4"
                        >
                            <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-xl">
                                <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <AlertTriangle className="text-red-500" size={28} />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    Delete Pocket
                                </h3>

                                <p className="text-gray-500 mt-2">
                                    Are you sure you want to delete this pocket?
                                    This action cannot be undone.
                                </p>

                                <div className="flex gap-3 mt-6">
                                    <button
                                        disabled={isDeleting}
                                        onClick={() => setDeletePocketId(null)}
                                        className="flex-1 py-3 rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-70 disabled:cursor-not-allowed"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        disabled={isDeleting}
                                        onClick={async () => {
                                            if (!deletePocketId) return;

                                            try {
                                                setIsDeleting(true);

                                                await deletePocket(deletePocketId);

                                                // tutup modal setelah delete sukses
                                                setDeletePocketId(null);

                                            } catch (err) {
                                                console.error(err);
                                            } finally {
                                                setIsDeleting(false);
                                            }
                                        }}
                                        className="flex-1 py-3 rounded-xl bg-red-500 text-white hover:bg-red-600 disabled:opacity-70 disabled:cursor-not-allowed"
                                    >
                                        {isDeleting ? (
                                            <div className='flex items-center justify-center'>
                                                <Loader2 size={18} className="animate-spin" />
                                            </div>
                                        ) : (
                                            "Delete"
                                        )}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};
