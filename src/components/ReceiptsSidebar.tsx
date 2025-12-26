import type { Component } from 'solid-js';

interface ReceiptsSidebarProps {
    currentView?: string;
    onNavigate?: (view: string) => void;
}

const ReceiptsSidebar: Component<ReceiptsSidebarProps> = (props) => {
    return (
        <aside class="w-64 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col justify-between h-full z-20 transition-colors duration-200">
            <div class="flex flex-col gap-4 p-4">
                <div class="flex items-center gap-3 px-2 py-2 mb-4">
                    <div class="bg-center bg-no-repeat bg-cover rounded-full size-10 bg-primary flex items-center justify-center text-white">
                        <span class="material-symbols-outlined text-2xl">receipt_long</span>
                    </div>
                    <h1 class="text-lg font-bold tracking-tight text-gray-900">ReceiptManager</h1>
                </div>

                <div class="flex flex-col gap-1">
                    <button
                        class={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${props.currentView === 'dashboard'
                            ? 'bg-primary/10 text-primary'
                            : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        onClick={() => props.onNavigate?.('dashboard')}
                    >
                        <span class="material-symbols-outlined">dashboard</span>
                        <p class="text-sm font-medium">Dashboard</p>
                    </button>
                    <button
                        class={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${props.currentView === 'receipts'
                            ? 'bg-primary/10 text-primary'
                            : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        onClick={() => props.onNavigate?.('receipts')}
                    >
                        <span class="material-symbols-outlined">receipt</span>
                        <p class="text-sm font-medium">Receipts</p>
                    </button>
                    <button
                        class={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${props.currentView === 'reports'
                            ? 'bg-primary/10 text-primary'
                            : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        onClick={() => props.onNavigate?.('reports')}
                    >
                        <span class="material-symbols-outlined">analytics</span>
                        <p class="text-sm font-medium">Reports</p>
                    </button>
                    <button
                        class={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${props.currentView === 'files'
                            ? 'bg-primary/10 text-primary'
                            : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        onClick={() => props.onNavigate?.('files')}
                    >
                        <span class="material-symbols-outlined">folder_shared</span>
                        <p class="text-sm font-medium">Files</p>
                    </button>
                </div>
            </div>

            <div class="p-4 border-t border-gray-200">
                <button
                    class={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors w-full ${props.currentView === 'settings'
                        ? 'bg-primary/10 text-primary'
                        : 'text-gray-600 hover:bg-gray-100'
                        }`}
                    onClick={() => props.onNavigate?.('settings')}
                >
                    <span class="material-symbols-outlined">settings</span>
                    <p class="text-sm font-medium">Settings</p>
                </button>
                <div class="flex items-center gap-3 px-3 py-3 mt-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <div class="size-8 rounded-full bg-gray-200 flex items-center justify-center">
                        <span class="material-symbols-outlined text-gray-500">account_circle</span>
                    </div>
                    <div class="flex flex-col">
                        <p class="text-sm font-medium leading-none text-gray-900">Alex Morgan</p>
                        <p class="text-xs text-gray-500 mt-1">Pro Plan</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default ReceiptsSidebar;

