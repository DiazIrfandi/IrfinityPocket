import React from 'react';
import { motion } from 'framer-motion';
import { LogOut, User, AtSign, Phone, Mail, Calendar, Wallet, Target, History } from 'lucide-react';
import { UserProfile } from '../types';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { formatIDR } from '../utils';

interface Props {
    user: SupabaseUser;
    profile: UserProfile;
    pocketsCount: number;
    totalBalance: number;
    transactionsCount: number;
    onSignOut: () => Promise<void>;
}

export const ProfileView: React.FC<Props> = ({ user, profile, pocketsCount, totalBalance, transactionsCount, onSignOut }) => {
    const joinDate = new Date(profile.created_at).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
    });

    const initials = profile.name
        .split(' ')
        .map(n => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    const stats = [
        { label: 'Total Balance', value: formatIDR(totalBalance), icon: Wallet, color: 'bg-blue-50 text-blue-600' },
        { label: 'Active Pockets', value: pocketsCount.toString(), icon: Target, color: 'bg-emerald-50 text-emerald-600' },
        { label: 'Transactions', value: transactionsCount.toString(), icon: History, color: 'bg-purple-50 text-purple-600' },
    ];

    const profileFields = [
        { label: 'Full Name', value: profile.name, icon: User },
        { label: 'Username', value: `@${profile.username}`, icon: AtSign },
        { label: 'Email Address', value: user.email ?? '', icon: Mail },
        { label: 'Phone Number', value: profile.phone || 'Not provided', icon: Phone },
        { label: 'Member Since', value: joinDate, icon: Calendar },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 pb-24 md:pb-8 max-w-2xl mx-auto"
        >
            {/* Profile Card */}
            <div className="bg-gray-900 rounded-3xl p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
                <div className="relative z-10 flex items-center gap-5">
                    <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center text-3xl font-extrabold tracking-tight shrink-0">
                        {initials}
                    </div>
                    <div>
                        <p className="text-gray-400 text-sm font-medium mb-1">Account</p>
                        <h1 className="text-2xl font-bold mb-0.5">{profile.name}</h1>
                        <p className="text-gray-400 text-sm">@{profile.username}</p>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                {stats.map(stat => {
                    const Icon = stat.icon;
                    return (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 text-center"
                        >
                            <div className={`w-10 h-10 rounded-2xl ${stat.color} flex items-center justify-center mx-auto mb-3`}>
                                <Icon size={20} />
                            </div>
                            <p className="text-xl font-bold text-gray-900 truncate">{stat.value}</p>
                            <p className="text-xs text-gray-500 font-medium mt-0.5">{stat.label}</p>
                        </motion.div>
                    );
                })}
            </div>

            {/* Profile Info */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-50">
                    <h2 className="font-bold text-gray-900">Profile Information</h2>
                </div>
                <div className="divide-y divide-gray-50">
                    {profileFields.map(field => {
                        const Icon = field.icon;
                        return (
                            <div key={field.label} className="px-6 py-4 flex items-center gap-4">
                                <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                                    <Icon size={18} className="text-gray-500" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 font-medium">{field.label}</p>
                                    <p className="text-gray-900 font-semibold">{field.value}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Sign Out */}
            <button
                onClick={onSignOut}
                className="w-full flex items-center justify-center gap-3 p-4 bg-rose-50 text-rose-600 font-bold rounded-3xl hover:bg-rose-100 transition-all active:scale-95 border border-rose-100"
            >
                <LogOut size={20} />
                Sign Out
            </button>
        </motion.div>
    );
};
