import type { Component } from 'solid-js';
import { onMount, createMemo, createSignal, createEffect } from 'solid-js';
import Sidebar from './Sidebar';
import FilterBar from './FilterBar';
import ReceiptsTable from './ReceiptsTable';
import { useReceiptsStore } from '../lib/receiptsStore';

interface ReceiptsProps {
    onNavigate?: (view: string, id?: string, searchQuery?: string) => void;
    onLogout?: () => void;
}

const Receipts: Component<ReceiptsProps> = (props) => {
    const { receipts, loading, error, loadReceipts } = useReceiptsStore();
    const [searchQuery, setSearchQuery] = createSignal('');

    const updateSearchFromUrl = () => {
        const params = new URLSearchParams(window.location.search);
        const urlQuery = params.get('search') || '';
        setSearchQuery(urlQuery);
    };

    onMount(() => {
        loadReceipts(true);
        updateSearchFromUrl();

        const handlePopState = () => {
            updateSearchFromUrl();
            loadReceipts(true);
        };

        window.addEventListener('popstate', handlePopState);

        return () => {
            window.removeEventListener('popstate', handlePopState);
        };
    });

    const filteredReceipts = createMemo(() => {
        const query = searchQuery().toLowerCase().trim();
        if (!query) return receipts();

        return receipts().filter(receipt => {
            if (receipt.merchant.toLowerCase().includes(query)) {
                return true;
            }

            if (receipt.items && receipt.items.length > 0) {
                const foundInItems = receipt.items.some(item =>
                    item.description?.toLowerCase().includes(query)
                );
                if (foundInItems) return true;
            }

            if (receipt.amount.toLowerCase().includes(query)) {
                return true;
            }

            if (receipt.category.toLowerCase().includes(query)) {
                return true;
            }

            return false;
        });
    });

    const handleEdit = (id: string) => {
        props.onNavigate?.('receipt-detail', id);
    };

    const handleDelete = (id: string) => {
    };

    const handleView = (id: string) => {
        props.onNavigate?.('receipt-detail', id);
    };

    return (
        <div class="bg-background-light text-text-main font-display overflow-hidden h-screen flex">
            <Sidebar currentView="receipts" onNavigate={props.onNavigate} />

            <main class="flex-1 flex flex-col h-full relative overflow-hidden">
                <div class="flex-1 overflow-y-auto p-6 md:p-8 lg:px-12 pb-20 md:pb-8">
                    <div class="max-w-[1200px] mx-auto flex flex-col gap-6">
                        <nav class="flex items-center text-sm text-gray-500">
                            <button
                                class="hover:text-primary transition-colors"
                                onClick={() => props.onNavigate?.('dashboard')}
                            >
                                Home
                            </button>
                            <span class="mx-2 text-gray-300">/</span>
                            <span class="text-[#111418] font-medium">Receipts</span>
                        </nav>

                        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h2 class="text-3xl font-bold tracking-tight text-[#111418]">Receipts</h2>
                                <p class="text-gray-500 mt-1">Manage and track your expenses in one place.</p>
                            </div>
                            <button
                                class="flex items-center justify-center gap-2 bg-primary hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm transition-all active:scale-95 group"
                                onClick={() => props.onNavigate?.('upload')}
                            >
                                <span class="material-symbols-outlined text-[20px] group-hover:-translate-y-0.5 transition-transform">cloud_upload</span>
                                <span>Upload New Receipt</span>
                            </button>
                        </div>

                        <FilterBar
                            initialSearchQuery={searchQuery()}
                            onSearchChange={(query) => {
                                setSearchQuery(query);
                            }}
                        />

                        {loading() && (
                            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                                <div class="flex flex-col items-center justify-center">
                                    <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                                    <p class="text-gray-500 text-sm">Loading receipts...</p>
                                </div>
                            </div>
                        )}

                        {error() && (
                            <div class="bg-red-50 border border-red-200 rounded-xl p-4">
                                <p class="text-red-800 text-sm">{error()}</p>
                            </div>
                        )}

                        {!loading() && (
                            <ReceiptsTable
                                receipts={filteredReceipts()}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                onView={handleView}
                            />
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Receipts;

