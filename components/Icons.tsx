import React from 'react';
import * as LucideIcons from 'lucide-react';

interface IconProps extends LucideIcons.LucideProps {
    name: string;
}

export const DynamicIcon: React.FC<IconProps> = ({ name, ...props }) => {
    const IconComponent = (LucideIcons as any)[name];
    if (!IconComponent) {
        return <LucideIcons.HelpCircle {...props} />;
    }
    return <IconComponent {...props} />;
};

export const AVAILABLE_ICONS = [
    'Wallet', 'Landmark', 'PiggyBank', 'CreditCard', 'Coins', 
    'Laptop', 'Car', 'Plane', 'Home', 'Smartphone', 'Gift', 'Heart'
];

export const AVAILABLE_COLORS = [
    'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500',
    'bg-rose-500', 'bg-orange-500', 'bg-amber-500', 'bg-emerald-500',
    'bg-teal-500', 'bg-cyan-500', 'bg-slate-800'
];
