import { useState } from 'react';
import { LayoutDashboard, Wallet, Target } from 'lucide-react';
import { useFinanceStore } from './store';
import { Dashboard } from './components/Dashboard';
import { PocketsView } from './components/PocketsView';
import { SavingsView } from './components/SavingsView';
import { TransactionModal } from './components/TransactionModal';
import { PocketModal } from './components/PocketModal';

type Tab = 'dashboard' | 'pockets' | 'savings';

export default function App() {
    const store = useFinanceStore();
    const [activeTab, setActiveTab] = useState<Tab>('dashboard');
    const [isTxModalOpen, setIsTxModalOpen] = useState(false);
    const [isPocketModalOpen, setIsPocketModalOpen] = useState(false);

    const navItems = [
        { id: 'dashboard', icon: LayoutDashboard, label: 'Home' },
        { id: 'pockets', icon: Wallet, label: 'Pockets' },
        { id: 'savings', icon: Target, label: 'Savings' },
    ];

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col md:flex-row">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-100 p-6 h-screen sticky top-0">
                <div className="flex items-center gap-3 mb-12">
                    <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center text-white font-bold text-xl">
                        F
                    </div>
                    <span className="text-xl font-bold text-gray-900 tracking-tight">Irfinity Pocket</span>
                </div>

                <nav className="flex-1 space-y-2">
                    {navItems.map(item => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id as Tab)}
                                className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all font-medium ${
                                    isActive 
                                        ? 'bg-gray-900 text-white shadow-md' 
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                            >
                                <Icon size={20} />
                                {item.label}
                            </button>
                        );
                    })}
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full">
                {activeTab === 'dashboard' && <Dashboard state={store} onOpenTransaction={() => setIsTxModalOpen(true)} />}
                {activeTab === 'pockets' && <PocketsView state={store} onAddPocket={() => setIsPocketModalOpen(true)} />}
                {activeTab === 'savings' && <SavingsView state={store} onAddGoal={() => setIsPocketModalOpen(true)} />}
            </main>

            {/* Mobile Bottom Nav */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 pb-safe z-40 px-6 py-3 flex justify-between items-center shadow-[0_-10px_40px_rgba(0,0,0,0.05)] rounded-t-3xl">
                {navItems.map(item => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as Tab)}
                            className={`flex flex-col items-center p-2 transition-colors ${
                                isActive ? 'text-gray-900' : 'text-gray-400'
                            }`}
                        >
                            <div className={`p-2 rounded-xl transition-all ${isActive ? 'bg-gray-100' : ''}`}>
                                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                            </div>
                            <span className="text-[10px] font-medium mt-1">{item.label}</span>
                        </button>
                    );
                })}
            </nav>

            {/* Modals */}
            <TransactionModal 
                isOpen={isTxModalOpen} 
                onClose={() => setIsTxModalOpen(false)} 
                pockets={store.pockets}
                onAdd={store.addTransaction}
            />
            
            <PocketModal
                isOpen={isPocketModalOpen}
                onClose={() => setIsPocketModalOpen(false)}
                onAdd={store.addPocket}
            />
        </div>
    );
}
