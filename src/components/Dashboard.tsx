import type { Component } from 'solid-js';
import { onMount, createMemo, createSignal } from 'solid-js';
import Sidebar from './Sidebar';
import Header from './Header';
import StatCard from './StatCard';
import MonthlySpendingChart from './MonthlySpendingChart';
import CategoryBreakdown from './CategoryBreakdown';
import RecentActivityTable from './RecentActivityTable';
import { useReceiptsStore } from '../lib/receiptsStore';

interface DashboardProps {
    onNavigate?: (view: string, id?: string, searchQuery?: string) => void;
    onLogout?: () => void;
}

const Dashboard: Component<DashboardProps> = (props) => {
    const { receipts, totalSpent, loading, loadReceipts } = useReceiptsStore();
    const [searchQuery, setSearchQuery] = createSignal('');

    onMount(() => {
        loadReceipts(true);
    });

    const receiptsProcessed = createMemo(() => receipts().length);
    const pendingReview = createMemo(() =>
        receipts().filter(r => r.status === 'processing' || r.status === 'rejected').length
    );

    const formatCurrency = (amount: number) => {
        return `€${amount.toFixed(2)}`;
    };

    const handleSearch = (e: KeyboardEvent) => {
        if (e.key === 'Enter' && searchQuery().trim()) {
            props.onNavigate?.('receipts', undefined, searchQuery().trim());
        }
    };

    const handleSearchClick = () => {
        if (searchQuery().trim()) {
            props.onNavigate?.('receipts', undefined, searchQuery().trim());
        }
    };

    return (
        <div class="bg-background-light text-text-main font-display overflow-hidden h-screen flex">
            <Sidebar currentView="dashboard" onNavigate={props.onNavigate} onLogout={props.onLogout} />

            <main class="flex-1 flex flex-col h-full relative overflow-hidden">
                <Header
                    title="Dashboard"
                    onUploadClick={() => props.onNavigate?.('upload')}
                    searchQuery={searchQuery()}
                    onSearchChange={setSearchQuery}
                    onSearchSubmit={(query) => props.onNavigate?.('receipts', undefined, query)}
                />

                <div class="flex-1 overflow-y-auto p-6 md:p-8 pb-20 md:pb-8 space-y-8">
                    <div class="md:hidden">
                        <div class="flex w-full h-12 items-center rounded-xl bg-white border border-gray-200 shadow-sm transition-all duration-200 focus-within:border-primary focus-within:shadow-md focus-within:shadow-primary/10">
                            <div class="px-4 text-gray-400 flex items-center justify-center">
                                <span class="material-symbols-outlined text-[20px]">search</span>
                            </div>
                            <input
                                class="flex-1 bg-transparent border-none text-sm text-[#111418] placeholder-gray-400 focus:outline-none focus:ring-0"
                                placeholder="Search receipts, vendors, items..."
                                type="text"
                                value={searchQuery()}
                                onInput={(e) => setSearchQuery(e.currentTarget.value)}
                                onKeyPress={handleSearch}
                            />
                            {searchQuery() && (
                                <button
                                    class="px-3 text-gray-400 hover:text-gray-600 transition-colors"
                                    onClick={() => setSearchQuery('')}
                                >
                                    <span class="material-symbols-outlined text-[18px]">close</span>
                                </button>
                            )}
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <StatCard
                            title="Total Spend"
                            value={formatCurrency(totalSpent())}
                            subtitle={receiptsProcessed() > 0 ? `${receiptsProcessed()} receipts` : "No data available"}
                            icon="trending_up"
                            iconBg="bg-green-100 text-green-700"
                        />
                        <StatCard
                            title="Receipts Processed"
                            value={receiptsProcessed().toString()}
                            subtitle={receiptsProcessed() > 0 ? "All time" : "No receipts yet"}
                            icon="receipt_long"
                        />
                        <StatCard
                            title="Pending Review"
                            value={pendingReview().toString()}
                            subtitle={pendingReview() > 0 ? "Needs attention" : "All clear"}
                            icon="hourglass_empty"
                            iconBg="bg-orange-100 text-orange-600"
                        />
                    </div>

                    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <MonthlySpendingChart />
                        <CategoryBreakdown />
                    </div>

                    <RecentActivityTable onNavigate={props.onNavigate} />
                </div>
            </main>
        </div>
    );
};

export default Dashboard;

