import type { Component } from 'solid-js';
import { createSignal } from 'solid-js';
import ReceiptRow, { type ReceiptData } from './ReceiptRow';
import Pagination from './Pagination';

interface ReceiptsTableProps {
    receipts?: ReceiptData[];
    onEdit?: (id: string) => void;
    onDelete?: (id: string) => void;
    onView?: (id: string) => void;
}

const ReceiptsTable: Component<ReceiptsTableProps> = (props) => {
    const [selectedReceipts, setSelectedReceipts] = createSignal<Set<string>>(new Set());
    const [currentPage, setCurrentPage] = createSignal(1);

    const receipts = () => props.receipts || [];
    const itemsPerPage = 10;
    const totalPages = () => Math.ceil(receipts().length / itemsPerPage);
    const paginatedReceipts = () => {
        const start = (currentPage() - 1) * itemsPerPage;
        return receipts().slice(start, start + itemsPerPage);
    };

    const handleSelect = (id: string, selected: boolean) => {
        setSelectedReceipts(prev => {
            const next = new Set(prev);
            if (selected) {
                next.add(id);
            } else {
                next.delete(id);
            }
            return next;
        });
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedReceipts(new Set(paginatedReceipts().map(r => r.id)));
        } else {
            setSelectedReceipts(new Set<string>());
        }
    };

    const allSelected = () => {
        const pageReceipts = paginatedReceipts();
        return pageReceipts.length > 0 && pageReceipts.every(r => selectedReceipts().has(r.id));
    };

    return (
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-12" scope="col">
                                <input
                                    class="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4 bg-white"
                                    type="checkbox"
                                    checked={allSelected()}
                                    onChange={(e) => handleSelectAll(e.currentTarget.checked)}
                                />
                            </th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider" scope="col">
                                Merchant
                            </th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider" scope="col">
                                Date
                            </th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider" scope="col">
                                Category
                            </th>
                            <th class="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider" scope="col">
                                Amount
                            </th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pl-10" scope="col">
                                Status
                            </th>
                            <th class="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider" scope="col">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-100">
                        {paginatedReceipts().length === 0 ? (
                            <tr>
                                <td colSpan={7} class="px-6 py-12 text-center">
                                    <div class="flex flex-col items-center justify-center">
                                        <span class="material-symbols-outlined text-6xl text-gray-400 mb-2">receipt_long</span>
                                        <p class="text-gray-500 text-sm">No receipts found</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            paginatedReceipts().map(receipt => (
                                <ReceiptRow
                                    receipt={{ ...receipt, selected: selectedReceipts().has(receipt.id) }}
                                    onSelect={handleSelect}
                                    onEdit={props.onEdit}
                                    onDelete={props.onDelete}
                                    onView={props.onView}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {receipts().length > 0 && (
                <Pagination
                    currentPage={currentPage()}
                    totalPages={totalPages()}
                    totalItems={receipts().length}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                />
            )}
        </div>
    );
};

export default ReceiptsTable;

