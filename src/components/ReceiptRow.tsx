import type { Component } from 'solid-js';

export interface ReceiptData {
    id: string;
    receiptNumber: string;
    merchant: string;
    merchantIcon?: string;
    merchantInitials: string;
    date: string;
    time: string;
    category: string;
    categoryColor: string;
    amount: string;
    status: 'approved' | 'processing' | 'rejected';
    selected?: boolean;
    items?: Array<{ description: string; quantity?: number; price?: number }>;
    rawReceipt?: any;
}

interface ReceiptRowProps {
    receipt: ReceiptData;
    onSelect?: (id: string, selected: boolean) => void;
    onEdit?: (id: string) => void;
    onDelete?: (id: string) => void;
    onView?: (id: string) => void;
}

const ReceiptRow: Component<ReceiptRowProps> = (props) => {
    const getStatusConfig = () => {
        switch (props.receipt.status) {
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

    const statusConfig = getStatusConfig();

    return (
        <tr class="hover:bg-gray-50 transition-colors group">
            <td class="px-6 py-4 whitespace-nowrap">
                <input
                    class="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4 bg-white"
                    type="checkbox"
                    checked={props.receipt.selected || false}
                    onChange={(e) => props.onSelect?.(props.receipt.id, e.currentTarget.checked)}
                />
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <div
                        class={`flex-shrink-0 h-9 w-9 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-600 ${props.receipt.merchantIcon ? 'bg-cover bg-center' : ''
                            }`}
                        style={props.receipt.merchantIcon ? `background-image: url('${props.receipt.merchantIcon}')` : ''}
                    >
                        {!props.receipt.merchantIcon && props.receipt.merchantInitials}
                    </div>
                    <div class="ml-4">
                        <button
                            class="text-sm font-medium text-gray-900 hover:text-primary transition-colors text-left"
                            onClick={() => props.onView?.(props.receipt.id)}
                        >
                            {props.receipt.merchant}
                        </button>
                        <div class="text-xs text-gray-500">{props.receipt.receiptNumber}</div>
                    </div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-600">{props.receipt.date}</div>
                <div class="text-xs text-gray-400">{props.receipt.time}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${props.receipt.categoryColor}`}>
                    {props.receipt.category}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-mono font-medium text-gray-900">
                {props.receipt.amount}
            </td>
            <td class="px-6 py-4 whitespace-nowrap pl-10">
                <span class={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text} border ${statusConfig.border}`}>
                    <span class={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`}></span>
                    {statusConfig.label}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        class="text-gray-400 hover:text-primary transition-colors p-1 rounded hover:bg-gray-100"
                        onClick={() => props.onEdit?.(props.receipt.id)}
                    >
                        <span class="material-symbols-outlined text-[20px]">edit</span>
                    </button>
                    <button
                        class="text-gray-400 hover:text-red-500 transition-colors p-1 rounded hover:bg-gray-100"
                        onClick={() => props.onDelete?.(props.receipt.id)}
                    >
                        <span class="material-symbols-outlined text-[20px]">delete</span>
                    </button>
                </div>
            </td>
        </tr>
    );
};

export default ReceiptRow;

