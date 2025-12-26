import type { Component } from 'solid-js';

interface SidebarProps {
    currentView?: string;
    onNavigate?: (view: string) => void;
}

const Sidebar: Component<SidebarProps> = (props) => {
    return (
        <aside class="w-64 bg-card-light border-r border-border-light flex-shrink-0 flex flex-col h-full hidden md:flex transition-colors duration-200">
            <div class="p-5 flex items-center gap-3">
                <div class="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 shadow-sm bg-primary/20 flex items-center justify-center">
                    <span class="material-symbols-outlined text-primary text-xl">receipt_long</span>
                </div>
                <h1 class="text-text-main text-lg font-bold leading-normal tracking-tight">ReceiptLy</h1>
            </div>

            <nav class="flex-1 flex flex-col gap-2 px-3 py-2 overflow-y-auto">
                <button
                    class={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${props.currentView === 'dashboard'
                        ? 'bg-primary/10 text-primary'
                        : 'hover:bg-background-light text-text-main'
                        }`}
                    onClick={() => props.onNavigate?.('dashboard')}
                >
                    <span class="material-symbols-outlined text-[24px]">dashboard</span>
                    <span class="text-sm font-bold leading-normal">Dashboard</span>
                </button>
                <button
                    class={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group ${props.currentView === 'receipts'
                        ? 'bg-primary/10 text-primary'
                        : 'hover:bg-background-light text-text-main'
                        }`}
                    onClick={() => props.onNavigate?.('receipts')}
                >
                    <span class="material-symbols-outlined text-[24px] text-text-secondary group-hover:text-text-main">receipt_long</span>
                    <span class="text-sm font-medium leading-normal">Receipts</span>
                </button>
                <button
                    class={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group ${props.currentView === 'analytics'
                        ? 'bg-primary/10 text-primary'
                        : 'hover:bg-background-light text-text-main'
                        }`}
                    onClick={() => props.onNavigate?.('analytics')}
                >
                    <span class="material-symbols-outlined text-[24px] text-text-secondary group-hover:text-text-main">pie_chart</span>
                    <span class="text-sm font-medium leading-normal">Analytics</span>
                </button>
                <button
                    class={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group ${props.currentView === 'settings'
                        ? 'bg-primary/10 text-primary'
                        : 'hover:bg-background-light text-text-main'
                        }`}
                    onClick={() => props.onNavigate?.('settings')}
                >
                    <span class="material-symbols-outlined text-[24px] text-text-secondary group-hover:text-text-main">settings</span>
                    <span class="text-sm font-medium leading-normal">Settings</span>
                </button>
            </nav>

            <div class="p-4 border-t border-border-light">
                <div class="flex items-center gap-3 p-2 rounded-lg hover:bg-background-light cursor-pointer transition-colors">
                    <div class="size-10 rounded-full bg-gray-200 flex items-center justify-center">
                        <span class="material-symbols-outlined text-text-secondary">account_circle</span>
                    </div>
                    <div class="flex flex-col overflow-hidden">
                        <p class="text-text-main text-sm font-bold truncate">User</p>
                        <p class="text-text-secondary text-xs truncate">user@example.com</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;

