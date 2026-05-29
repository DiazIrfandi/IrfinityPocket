import { useState } from 'react';
import { LayoutDashboard, Wallet, Target, History, UserCircle, Loader2 } from 'lucide-react';
import { useFinanceStore } from './store';
import { Dashboard } from './components/Dashboard';
import { PocketsView } from './components/PocketsView';
import { SavingsView } from './components/SavingsView';
import { TransactionsView } from './components/TransactionsView';
import { ProfileView } from './components/ProfileView';
import { LandingPage } from './components/LandingPage';
import { TransactionModal } from './components/TransactionModal';
import { PocketModal } from './components/PocketModal';

type Tab = 'dashboard' | 'pockets' | 'savings' | 'transactions' | 'profile';

export default function App() {
    const store = useFinanceStore();
    const [activeTab, setActiveTab] = useState<Tab>('dashboard');
    const [isTxModalOpen, setIsTxModalOpen] = useState(false);
    const [isPocketModalOpen, setIsPocketModalOpen] = useState(false);

    const navItems = [
        { id: 'dashboard', icon: LayoutDashboard, label: 'Home' },
        { id: 'pockets', icon: Wallet, label: 'Pockets' },
        { id: 'savings', icon: Target, label: 'Savings' },
        { id: 'transactions', icon: History, label: 'Transactions' },
        { id: 'profile', icon: UserCircle, label: 'Profile' },
    ];

    // Loading screen
    if (store.loading) {
        return (
            <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center gap-4">
                <div className="w-16 h-16 bg-gray-900 rounded-3xl flex items-center justify-center text-white font-extrabold text-3xl shadow-xl">I</div>
                <Loader2 size={24} className="text-gray-400 animate-spin" />
                <p className="text-gray-400 font-medium">Loading Irfinity Pocket...</p>
            </div>
        );
    }

    // Not logged in — show landing page
    if (!store.user) {
        return (
            <LandingPage
                onSignIn={store.signIn}
                onSignUp={store.signUp}
                authError={store.authError}
                loading={store.loading}
            />
        );
    }

    const totalBalance = store.pockets.reduce((sum, p) => sum + p.balance, 0);

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col md:flex-row">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-100 p-6 h-screen sticky top-0">
                <div className="flex items-center gap-3 mb-12">
                    <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center text-white font-bold text-xl">
                        I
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

                {/* Sidebar Profile Footer */}
                {store.profile && (
                    <div className="flex items-center gap-3 mt-6 p-3 rounded-2xl bg-gray-50">
                        <div className="w-9 h-9 bg-gray-900 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0">
                            {store.profile.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="font-semibold text-gray-900 text-sm truncate">{store.profile.name}</p>
                            <p className="text-xs text-gray-400 truncate">@{store.profile.username}</p>
                        </div>
                    </div>
                )}
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full">
                {activeTab === 'dashboard' && <Dashboard state={store} onOpenTransaction={() => setIsTxModalOpen(true)} />}
                {activeTab === 'pockets' && <PocketsView state={store} onAddPocket={() => setIsPocketModalOpen(true)} />}
                {activeTab === 'savings' && <SavingsView state={store} onAddGoal={() => setIsPocketModalOpen(true)} />}
                {activeTab === 'transactions' && <TransactionsView state={store} onDeleteTransaction={store.deleteTransaction} />}
                {activeTab === 'profile' && store.profile && (
                    <ProfileView
                        user={store.user}
                        profile={store.profile}
                        pocketsCount={store.pockets.length}
                        totalBalance={totalBalance}
                        transactionsCount={store.transactions.length}
                        onSignOut={store.signOut}
                    />
                )}
            </main>

            {/* Mobile Bottom Nav */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 pb-safe z-40 px-2 py-2 flex justify-between items-center shadow-[0_-10px_40px_rgba(0,0,0,0.05)] rounded-t-3xl">
                {navItems.map(item => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as Tab)}
                            className={`flex flex-col items-center p-2 transition-colors flex-1 ${
                                isActive ? 'text-gray-900' : 'text-gray-400'
                            }`}
                        >
                            <div className={`p-2 rounded-xl transition-all ${isActive ? 'bg-gray-100' : ''}`}>
                                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                            </div>
                            <span className="text-[9px] font-medium mt-0.5">{item.label}</span>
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
