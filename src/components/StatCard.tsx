import type { Component } from 'solid-js';

interface StatCardProps {
    title: string;
    value: string;
    change?: string;
    changeType?: 'positive' | 'negative' | 'neutral';
    subtitle?: string;
    icon: string;
    iconBg?: string;
}

const StatCard: Component<StatCardProps> = (props) => {
    const changeColorClass = () => {
        if (props.changeType === 'positive') return 'text-green-600 bg-green-50';
        if (props.changeType === 'negative') return 'text-red-600 bg-red-50';
        return 'text-text-secondary';
    };

    const iconBgClass = () => props.iconBg || 'bg-blue-100 text-primary';

    return (
        <div class="bg-card-light rounded-xl p-6 border border-border-light shadow-sm flex flex-col gap-3">
            <div class="flex justify-between items-start">
                <p class="text-text-secondary text-sm font-medium">{props.title}</p>
                <div class={`p-1.5 rounded-md ${iconBgClass()}`}>
                    <span class="material-symbols-outlined text-[16px]">{props.icon}</span>
                </div>
            </div>
            <div class="flex items-baseline gap-2">
                <p class="text-3xl font-bold text-text-main">{props.value}</p>
                {props.change && (
                    <span class={`text-sm font-bold px-2 py-0.5 rounded-full ${changeColorClass()}`}>
                        {props.change}
                    </span>
                )}
            </div>
            {props.subtitle && (
                <p class="text-xs text-text-secondary">{props.subtitle}</p>
            )}
        </div>
    );
};

export default StatCard;

