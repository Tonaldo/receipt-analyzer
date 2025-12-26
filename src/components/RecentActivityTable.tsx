import type { Component } from 'solid-js';
import { onMount, createMemo } from 'solid-js';
import { useReceiptsStore } from '../lib/receiptsStore';
import type { ReceiptData } from './ReceiptRow';

interface RecentActivityTableProps {
    onNavigate?: (view: 'dashboard' | 'upload' | 'receipts' | 'receipt-detail', id?: string) => void;
}

const RecentActivityTable: Component<RecentActivityTableProps> = (props) => {
    const { receipts, loading, loadReceipts } = useReceiptsStore();

    onMount(() => {
        loadReceipts();
    });

    const recentReceipts = createMemo(() => {
        return receipts().slice(0, 5);
    });

    const getStatusConfig = (status: ReceiptData['status']) => {
        switch (status) {
            case 'approved':
                return {
                    bg: 'bg-green-50',
                    text: 'text-green-700',
                    border: 'border-green-200',
                    dot: 'bg-green-500',
                    label: 'Approved',
                };
            case 'processing':
                return {
                    bg: 'bg-blue-50',
                    text: 'text-blue-700',
                    border: 'border-blue-200',
                    dot: 'bg-blue-500 animate-pulse',
                    label: 'Processing',
                };
            case 'rejected':
                return {
                    bg: 'bg-red-50',
                    text: 'text-red-700',
                    border: 'border-red-200',
                    dot: 'bg-red-500',
                    label: 'Rejected',
                };
        }
    };

    const handleViewAll = () => {
        props.onNavigate?.('receipts');
    };

    const handleViewReceipt = (id: string) => {
        props.onNavigate?.('receipt-detail', id);
    };

    return (
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
            <div class="p-4 sm:p-6 border-b border-gray-200 flex flex-wrap gap-4 items-center justify-between">
                <div>
                    <h3 class="text-lg font-bold text-[#111418]">Recent Activity</h3>
                    <p class="text-sm text-gray-500">Manage your latest receipt uploads.</p>
                </div>
                <button
                    class="text-primary text-sm font-bold hover:underline"
                    onClick={handleViewAll}
                >
                    View All
                </button>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                    <thead>
                        <tr class="bg-gray-50 border-b border-gray-200">
                            <th class="py-3 sm:py-4 px-4 sm:px-6 text-xs font-semibold uppercase tracking-wider text-gray-500">Merchant</th>
                            <th class="py-3 sm:py-4 px-4 sm:px-6 text-xs font-semibold uppercase tracking-wider text-gray-500">Date</th>
                            <th class="py-3 sm:py-4 px-4 sm:px-6 text-xs font-semibold uppercase tracking-wider text-gray-500 hidden sm:table-cell">Category</th>
                            <th class="py-3 sm:py-4 px-4 sm:px-6 text-xs font-semibold uppercase tracking-wider text-gray-500">Amount</th>
                            <th class="py-3 sm:py-4 px-4 sm:px-6 text-xs font-semibold uppercase tracking-wider text-gray-500 text-center">Status</th>
                            <th class="py-3 sm:py-4 px-4 sm:px-6 text-xs font-semibold uppercase tracking-wider text-gray-500 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200">
                        {loading() && (
                            <tr>
                                <td colSpan={6} class="py-12 px-6 text-center">
                                    <div class="flex flex-col items-center justify-center">
                                        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-2"></div>
                                        <p class="text-gray-500 text-sm">Loading...</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                        {!loading() && recentReceipts().length === 0 && (
                            <tr>
                                <td colSpan={6} class="py-12 px-6 text-center">
                                    <div class="flex flex-col items-center justify-center">
                                        <span class="material-symbols-outlined text-6xl text-gray-400 mb-2">receipt_long</span>
                                        <p class="text-gray-500 text-sm">No recent activity</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                        {!loading() && recentReceipts().map((receipt) => {
                            const statusConfig = getStatusConfig(receipt.status);
                            return (
                                <tr
                                    class="hover:bg-gray-50 transition-colors group cursor-pointer"
                                    onClick={() => handleViewReceipt(receipt.id)}
                                >
                                    <td class="py-3 sm:py-4 px-4 sm:px-6 whitespace-nowrap">
                                        <div class="flex items-center">
                                            <div
                                                class={`flex-shrink-0 h-8 w-8 sm:h-9 sm:w-9 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-600 ${receipt.merchantIcon ? 'bg-cover bg-center' : ''}`}
                                                style={receipt.merchantIcon ? `background-image: url('${receipt.merchantIcon}')` : ''}
                                            >
                                                {!receipt.merchantIcon && receipt.merchantInitials}
                                            </div>
                                            <div class="ml-3 sm:ml-4">
                                                <div class="text-sm font-medium text-gray-900 group-hover:text-primary transition-colors">
                                                    {receipt.merchant}
                                                </div>
                                                <div class="text-xs text-gray-500">{receipt.receiptNumber}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td class="py-3 sm:py-4 px-4 sm:px-6 whitespace-nowrap">
                                        <div class="text-sm text-gray-600">{receipt.date}</div>
                                        {receipt.time && (
                                            <div class="text-xs text-gray-400">{receipt.time}</div>
                                        )}
                                    </td>
                                    <td class="py-3 sm:py-4 px-4 sm:px-6 whitespace-nowrap hidden sm:table-cell">
                                        <span class={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${receipt.categoryColor}`}>
                                            {receipt.category}
                                        </span>
                                    </td>
                                    <td class="py-3 sm:py-4 px-4 sm:px-6 whitespace-nowrap text-right text-sm font-mono font-medium text-gray-900">
                                        {receipt.amount}
                                    </td>
                                    <td class="py-3 sm:py-4 px-4 sm:px-6 whitespace-nowrap text-center">
                                        <span class={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text} border ${statusConfig.border}`}>
                                            <span class={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`}></span>
                                            <span class="hidden sm:inline">{statusConfig.label}</span>
                                        </span>
                                    </td>
                                    <td class="py-3 sm:py-4 px-4 sm:px-6 whitespace-nowrap text-right text-sm font-medium">
                                        <button
                                            class="text-gray-400 hover:text-primary transition-colors p-1 rounded hover:bg-gray-100 opacity-0 group-hover:opacity-100"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleViewReceipt(receipt.id);
                                            }}
                                            title="View receipt"
                                        >
                                            <span class="material-symbols-outlined text-[18px] sm:text-[20px]">visibility</span>
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RecentActivityTable;