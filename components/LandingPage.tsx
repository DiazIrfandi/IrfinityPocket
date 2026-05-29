import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Wallet, Target, BarChart3, Shield, ArrowRight, Eye, EyeOff,
    TrendingUp, TrendingDown, ArrowLeftRight, CheckCircle2, Loader2
} from 'lucide-react';

interface Props {
    onSignIn: (email: string, password: string) => Promise<void>;
    onSignUp: (name: string, username: string, email: string, password: string, phone: string) => Promise<void>;
    authError: string | null;
    loading: boolean;
}

const features = [
    {
        icon: Wallet,
        title: 'Smart Pockets',
        description: 'Organize your money into different pockets — daily wallet, savings, bank accounts, and more.',
        color: 'from-blue-500 to-blue-600',
        bg: 'bg-blue-50',
        textColor: 'text-blue-600',
    },
    {
        icon: Target,
        title: 'Savings Goals',
        description: 'Set a target amount for your dream purchases and track your progress in real-time.',
        color: 'from-emerald-500 to-emerald-600',
        bg: 'bg-emerald-50',
        textColor: 'text-emerald-600',
    },
    {
        icon: BarChart3,
        title: 'Full Transaction History',
        description: 'Easily search and filter your income, expenses, and transfers with powerful filtering tools.',
        color: 'from-purple-500 to-purple-600',
        bg: 'bg-purple-50',
        textColor: 'text-purple-600',
    },
    {
        icon: Shield,
        title: 'Cloud Sync & Secure',
        description: 'Your financial data is safely stored in the cloud via Supabase — accessible from anywhere.',
        color: 'from-rose-500 to-rose-600',
        bg: 'bg-rose-50',
        textColor: 'text-rose-600',
    },
];

const mockTransactions = [
    { type: 'INCOME', category: 'Salary', amount: 'Rp 20.000.000', pocket: 'Bank BCA', isIncome: true },
    { type: 'EXPENSE', category: 'Groceries', amount: 'Rp 450.000', pocket: 'Main Wallet', isIncome: false },
    { type: 'TRANSFER', category: 'Macbook Pro Fund', amount: 'Rp 2.000.000', pocket: 'Savings Goal', isTransfer: true },
    { type: 'EXPENSE', category: 'Subscription', amount: 'Rp 150.000', pocket: 'Main Wallet', isIncome: false },
];

export const LandingPage: React.FC<Props> = ({ onSignIn, onSignUp, authError, loading }) => {
    const [mode, setMode] = useState<'landing' | 'login' | 'register'>('landing');

    // Login state
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [showLoginPass, setShowLoginPass] = useState(false);

    // Register state
    const [regName, setRegName] = useState('');
    const [regUsername, setRegUsername] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regPhone, setRegPhone] = useState('');
    const [showRegPass, setShowRegPass] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSignIn(loginEmail, loginPassword);
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSignUp(regName, regUsername, regEmail, regPassword, regPhone);
    };

    const inputClass = "w-full px-4 py-3.5 rounded-2xl bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 focus:outline-none transition-all text-gray-900 placeholder:text-gray-400";

    return (
        <div className="min-h-screen bg-white">
            {/* Navbar */}
            <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 px-6 py-4">
                <div className="max-w-5xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gray-900 rounded-xl flex items-center justify-center text-white font-bold text-lg">I</div>
                        <span className="text-lg font-bold text-gray-900">Irfinity Pocket</span>
                    </div>
                </div>
            </nav>

            {/* Auth Modal Overlay */}
            <AnimatePresence>
                {(mode === 'login' || mode === 'register') && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
                        onClick={(e) => { if (e.target === e.currentTarget) setMode('landing'); }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                            className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl overflow-y-auto max-h-[90vh]"
                        >
                            {/* Auth Header */}
                            <div className="mb-6">
                                <div className="w-12 h-12 bg-gray-900 rounded-2xl flex items-center justify-center text-white font-bold text-2xl mb-4">I</div>
                                <h2 className="text-2xl font-bold text-gray-900">
                                    {mode === 'login' ? 'Welcome back' : 'Create your account'}
                                </h2>
                                <p className="text-gray-500 mt-1">
                                    {mode === 'login'
                                        ? 'Sign in to access your Irfinity Pocket.'
                                        : 'Start managing your finances smarter today.'}
                                </p>
                            </div>

                            {/* Error message */}
                            <AnimatePresence>
                                {authError && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl px-4 py-3 mb-5 text-sm font-medium"
                                    >
                                        {authError}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Login Form */}
                            {mode === 'login' && (
                                <form onSubmit={handleLogin} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                                        <input
                                            type="email"
                                            placeholder="your@email.com"
                                            value={loginEmail}
                                            onChange={e => setLoginEmail(e.target.value)}
                                            required
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                                        <div className="relative">
                                            <input
                                                type={showLoginPass ? 'text' : 'password'}
                                                placeholder="Your password"
                                                value={loginPassword}
                                                onChange={e => setLoginPassword(e.target.value)}
                                                required
                                                className={`${inputClass} pr-12`}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowLoginPass(!showLoginPass)}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            >
                                                {showLoginPass ? <EyeOff size={20} /> : <Eye size={20} />}
                                            </button>
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl hover:bg-gray-800 transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                                    >
                                        {loading ? <Loader2 size={20} className="animate-spin" /> : 'Sign In'}
                                    </button>
                                    <p className="text-center text-sm text-gray-500 mt-4">
                                        Don't have an account?{' '}
                                        <button type="button" onClick={() => setMode('register')} className="font-bold text-gray-900 hover:underline">
                                            Register here
                                        </button>
                                    </p>
                                </form>
                            )}

                            {/* Register Form */}
                            {mode === 'register' && (
                                <form onSubmit={handleRegister} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
                                        <input
                                            type="text"
                                            placeholder="Your Full Name"
                                            value={regName}
                                            onChange={e => setRegName(e.target.value)}
                                            required
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                            Username ID <span className="text-gray-400 font-normal">(unique, no spaces)</span>
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">@</span>
                                            <input
                                                type="text"
                                                placeholder="yourusername"
                                                value={regUsername}
                                                onChange={e => setRegUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                                                required
                                                minLength={3}
                                                pattern="^[a-z0-9_]+$"
                                                title="Only lowercase letters, numbers, and underscores are allowed."
                                                className={`${inputClass} pl-9`}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                                        <input
                                            type="email"
                                            placeholder="your@email.com"
                                            value={regEmail}
                                            onChange={e => setRegEmail(e.target.value)}
                                            required
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number</label>
                                        <input
                                            type="tel"
                                            placeholder="+62 812 3456 7890"
                                            value={regPhone}
                                            onChange={e => setRegPhone(e.target.value)}
                                            required
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                                        <div className="relative">
                                            <input
                                                type={showRegPass ? 'text' : 'password'}
                                                placeholder="At least 8 characters"
                                                value={regPassword}
                                                onChange={e => setRegPassword(e.target.value)}
                                                required
                                                minLength={8}
                                                className={`${inputClass} pr-12`}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowRegPass(!showRegPass)}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            >
                                                {showRegPass ? <EyeOff size={20} /> : <Eye size={20} />}
                                            </button>
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl hover:bg-gray-800 transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                                    >
                                        {loading ? <Loader2 size={20} className="animate-spin" /> : 'Create Account'}
                                    </button>
                                    <p className="text-center text-sm text-gray-500 mt-4">
                                        Already have an account?{' '}
                                        <button type="button" onClick={() => setMode('login')} className="font-bold text-gray-900 hover:underline">
                                            Sign In
                                        </button>
                                    </p>
                                </form>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Hero Section */}
            <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                    <div className="inline-flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full text-sm font-semibold text-gray-600 mb-6">
                        <TrendingUp size={16} className="text-emerald-500" />
                        Smarter personal finance management
                    </div>
                    <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight tracking-tight mb-6">
                        Your money,<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-700 to-gray-400">fully in control.</span>
                    </h1>
                    <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10">
                        Irfinity Pocket helps you track income, expenses, and savings goals across multiple wallets — all synced to the cloud.
                    </p>
                    <div className="flex items-center justify-center gap-4 flex-wrap">
                        <button
                            onClick={() => setMode('register')}
                            className="px-8 py-4 bg-gray-900 text-white font-bold rounded-2xl hover:bg-gray-800 transition-all active:scale-95 shadow-lg flex items-center gap-2"
                        >
                            Start for Free <ArrowRight size={20} />
                        </button>
                        <button
                            onClick={() => setMode('login')}
                            className="px-8 py-4 bg-white text-gray-700 font-bold rounded-2xl hover:bg-gray-50 transition-all border border-gray-200"
                        >
                            Sign In
                        </button>
                    </div>
                </motion.div>
            </section>

            {/* Mock Dashboard Preview */}
            <section className="max-w-5xl mx-auto px-6 pb-20">
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.7 }}
                    className="bg-gray-900 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-2xl"
                >
                    <div className="absolute top-0 right-0 w-72 h-72 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/3 translate-x-1/4" />
                    <div className="relative z-10">
                        <p className="text-gray-400 font-medium mb-1">Total Net Worth</p>
                        <p className="text-4xl font-bold mb-8">Rp 42.750.000</p>
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <div className="bg-white/10 rounded-2xl p-4">
                                <p className="text-gray-300 text-sm mb-1">💼 Available</p>
                                <p className="text-xl font-bold">Rp 17.750.000</p>
                            </div>
                            <div className="bg-white/10 rounded-2xl p-4">
                                <p className="text-gray-300 text-sm mb-1">🎯 Savings</p>
                                <p className="text-xl font-bold">Rp 25.000.000</p>
                            </div>
                        </div>
                        <div className="bg-white/10 rounded-2xl p-4 space-y-3">
                            <p className="text-gray-300 text-sm font-semibold">Recent Transactions</p>
                            {mockTransactions.map((tx, i) => (
                                <div key={i} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${tx.isTransfer ? 'bg-blue-500/20' : tx.isIncome ? 'bg-emerald-500/20' : 'bg-rose-500/20'
                                            }`}>
                                            {tx.isTransfer ? <ArrowLeftRight size={16} className="text-blue-400" /> :
                                                tx.isIncome ? <TrendingUp size={16} className="text-emerald-400" /> :
                                                    <TrendingDown size={16} className="text-rose-400" />}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold">{tx.category}</p>
                                            <p className="text-xs text-gray-400">{tx.pocket}</p>
                                        </div>
                                    </div>
                                    <p className={`text-sm font-bold ${tx.isTransfer ? 'text-white' : tx.isIncome ? 'text-emerald-400' : 'text-rose-400'
                                        }`}>
                                        {tx.isIncome ? '+' : tx.isTransfer ? '' : '-'}{tx.amount}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Features Section */}
            <section className="max-w-5xl mx-auto px-6 pb-24">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-gray-900 mb-3">Everything you need</h2>
                    <p className="text-gray-500">Powerful tools for your everyday financial management.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {features.map((feature, i) => {
                        const Icon = feature.icon;
                        return (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 * i, duration: 0.5 }}
                                className="bg-white border border-gray-100 rounded-3xl p-7 hover:shadow-md transition-shadow"
                            >
                                <div className={`w-14 h-14 ${feature.bg} rounded-2xl flex items-center justify-center mb-5`}>
                                    <Icon size={28} className={feature.textColor} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                                <p className="text-gray-500 leading-relaxed">{feature.description}</p>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* CTA Section */}
            <section className="max-w-5xl mx-auto px-6 pb-24">
                <div className="bg-gray-900 rounded-3xl p-10 text-center text-white relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#374151,_transparent)] opacity-50" />
                    <div className="relative z-10">
                        <div className="flex justify-center gap-2 mb-5">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="flex items-center gap-1">
                                    <CheckCircle2 size={18} className="text-emerald-400" />
                                    <span className="text-sm text-gray-300">{['Free Forever', 'Cloud Synced', 'Secure'][i - 1]}</span>
                                </div>
                            ))}
                        </div>
                        <h2 className="text-3xl font-bold mb-4">Ready to take control?</h2>
                        <p className="text-gray-400 mb-8 max-w-md mx-auto">Join Irfinity Pocket and start managing your finances smarter — in minutes.</p>
                        <button
                            onClick={() => setMode('register')}
                            className="px-10 py-4 bg-white text-gray-900 font-bold rounded-2xl hover:bg-gray-100 transition-all active:scale-95 shadow-lg"
                        >
                            Create Free Account
                        </button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-gray-100 py-8 text-center text-gray-400 text-sm px-6">
                © {new Date().getFullYear()} Irfinity Pocket — Built with ❤️
            </footer>
        </div>
    );
};
