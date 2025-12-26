import type { Component } from 'solid-js';

interface TopNavBarProps {
    onNavigate?: (view: string) => void;
}

const TopNavBar: Component<TopNavBarProps> = (props) => {
    return (
        <header class="flex items-center justify-between whitespace-nowrap border-b border-solid border-gray-200 bg-white px-10 py-3 sticky top-0 z-50">
            <div class="flex items-center gap-4">
                <div class="size-8 flex items-center justify-center text-primary">
                    <span class="material-symbols-outlined text-3xl">receipt_long</span>
                </div>
                <h2 class="text-lg font-bold leading-tight tracking-[-0.015em] text-[#111418]">ReceiptAnalyzer</h2>
            </div>
            <div class="flex flex-1 justify-end gap-8">
                <div class="hidden md:flex items-center gap-9">
                    <button
                        class="text-sm font-medium leading-normal text-[#111418] hover:text-primary transition-colors"
                        onClick={() => props.onNavigate?.('dashboard')}
                    >
                        Dashboard
                    </button>
                    <button
                        class="text-sm font-medium leading-normal text-[#111418] hover:text-primary transition-colors"
                        onClick={() => props.onNavigate?.('history')}
                    >
                        History
                    </button>
                    <button
                        class="text-sm font-medium leading-normal text-[#111418] hover:text-primary transition-colors"
                        onClick={() => props.onNavigate?.('settings')}
                    >
                        Settings
                    </button>
                </div>
                <div class="bg-center bg-no-repeat bg-cover rounded-full size-10 border border-gray-200 flex items-center justify-center bg-gray-200">
                    <span class="material-symbols-outlined text-text-secondary">account_circle</span>
                </div>
            </div>
        </header>
    );
};

export default TopNavBar;

