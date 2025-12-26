import type { Component } from 'solid-js';

interface PaginationProps {
    currentPage?: number;
    totalPages?: number;
    totalItems?: number;
    itemsPerPage?: number;
    onPageChange?: (page: number) => void;
}

const Pagination: Component<PaginationProps> = (props) => {
    const currentPage = () => props.currentPage || 1;
    const totalPages = () => props.totalPages || 1;
    const totalItems = () => props.totalItems || 0;
    const itemsPerPage = () => props.itemsPerPage || 10;

    const startItem = () => (currentPage() - 1) * itemsPerPage() + 1;
    const endItem = () => Math.min(currentPage() * itemsPerPage(), totalItems());

    return (
        <div class="px-6 py-4 flex items-center justify-between border-t border-gray-200 bg-gray-50">
            <div class="flex-1 flex justify-between sm:hidden">
                <button
                    class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                    disabled={currentPage() === 1}
                    onClick={() => props.onPageChange?.(currentPage() - 1)}
                >
                    Previous
                </button>
                <button
                    class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                    disabled={currentPage() === totalPages()}
                    onClick={() => props.onPageChange?.(currentPage() + 1)}
                >
                    Next
                </button>
            </div>

            <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                    <p class="text-sm text-gray-700">
                        Showing <span class="font-medium text-gray-900">{startItem()}</span> to{' '}
                        <span class="font-medium text-gray-900">{endItem()}</span> of{' '}
                        <span class="font-medium text-gray-900">{totalItems()}</span> results
                    </p>
                </div>
                <div>
                    <nav aria-label="Pagination" class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                        <button
                            class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={currentPage() === 1}
                            onClick={() => props.onPageChange?.(currentPage() - 1)}
                        >
                            <span class="sr-only">Previous</span>
                            <span class="material-symbols-outlined text-[20px]">chevron_left</span>
                        </button>

                        {Array.from({ length: Math.min(totalPages(), 10) }, (_, i) => {
                            const page = i + 1;
                            const isCurrent = page === currentPage();

                            if (page === 1 || page === totalPages() || (page >= currentPage() - 1 && page <= currentPage() + 1)) {
                                return (
                                    <button
                                        class={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${isCurrent
                                            ? 'z-10 bg-primary/10 border-primary text-primary'
                                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                            }`}
                                        onClick={() => props.onPageChange?.(page)}
                                    >
                                        {page}
                                    </button>
                                );
                            }

                            if (page === currentPage() - 2 || page === currentPage() + 2) {
                                return (
                                    <span class="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                                        ...
                                    </span>
                                );
                            }

                            return null;
                        })}

                        <button
                            class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={currentPage() === totalPages()}
                            onClick={() => props.onPageChange?.(currentPage() + 1)}
                        >
                            <span class="sr-only">Next</span>
                            <span class="material-symbols-outlined text-[20px]">chevron_right</span>
                        </button>
                    </nav>
                </div>
            </div>
        </div>
    );
};

export default Pagination;

