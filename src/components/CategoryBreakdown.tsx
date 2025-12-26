import type { Component } from 'solid-js';

const CategoryBreakdown: Component = () => {
    return (
        <div class="bg-card-light rounded-xl border border-border-light shadow-sm p-6 flex flex-col">
            <h3 class="text-lg font-bold text-text-main mb-6">Expenses by Category</h3>
            <div class="flex-1 flex flex-col items-center justify-center min-h-[200px]">
                <div class="text-center">
                    <span class="material-symbols-outlined text-6xl text-text-secondary mb-2">pie_chart</span>
                    <p class="text-text-secondary text-sm">No category data available</p>
                </div>
            </div>
        </div>
    );
};

export default CategoryBreakdown;

