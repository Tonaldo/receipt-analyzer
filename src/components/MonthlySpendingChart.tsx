import type { Component } from 'solid-js';
import { createSignal } from 'solid-js';

const MonthlySpendingChart: Component = () => {
    const [selectedPeriod, setSelectedPeriod] = createSignal<'30' | '90'>('30');

    return (
        <div class="lg:col-span-2 bg-card-light rounded-xl border border-border-light shadow-sm p-6">
            <div class="flex justify-between items-center mb-6">
                <h3 class="text-lg font-bold text-text-main">Monthly Spending</h3>
                <div class="flex gap-2">
                    <button
                        class={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${selectedPeriod() === '30'
                            ? 'bg-primary text-white'
                            : 'text-text-secondary hover:bg-background-light'
                            }`}
                        onClick={() => setSelectedPeriod('30')}
                    >
                        30 Days
                    </button>
                    <button
                        class={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${selectedPeriod() === '90'
                            ? 'bg-primary text-white'
                            : 'text-text-secondary hover:bg-background-light'
                            }`}
                        onClick={() => setSelectedPeriod('90')}
                    >
                        90 Days
                    </button>
                </div>
            </div>
            <div class="h-64 w-full flex items-center justify-center">
                <div class="text-center">
                    <span class="material-symbols-outlined text-6xl text-text-secondary mb-2">bar_chart</span>
                    <p class="text-text-secondary text-sm">No spending data available</p>
                </div>
            </div>
        </div>
    );
};

export default MonthlySpendingChart;

