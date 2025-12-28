import type { Component } from 'solid-js';
import { createSignal, onMount, createEffect } from 'solid-js';

interface FilterBarProps {
    initialSearchQuery?: string;
    onSearchChange?: (query: string) => void;
}

const FilterBar: Component<FilterBarProps> = (props) => {
    const [searchQuery, setSearchQuery] = createSignal('');

    onMount(() => {
        const params = new URLSearchParams(window.location.search);
        const urlQuery = params.get('search') || '';
        const initialQuery = props.initialSearchQuery || urlQuery;
        setSearchQuery(initialQuery);
        if (initialQuery) {
            props.onSearchChange?.(initialQuery);
        }
    });

    createEffect(() => {
        if (props.initialSearchQuery !== undefined) {
            setSearchQuery(props.initialSearchQuery);
        }
    });

    return (
        <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
            <div class="w-full lg:max-w-md relative group">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span class="material-symbols-outlined text-gray-400 group-focus-within:text-primary transition-colors">search</span>
                </div>
                <input
                    class="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg leading-5 bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm transition-shadow"
                    placeholder="Search by merchant, items, or amount..."
                    type="text"
                    value={searchQuery()}
                    onInput={(e) => {
                        const value = e.currentTarget.value;
                        setSearchQuery(value);
                        props.onSearchChange?.(value);
                        const url = new URL(window.location.href);
                        if (value.trim()) {
                            url.searchParams.set('search', value.trim());
                        } else {
                            url.searchParams.delete('search');
                        }
                        window.history.replaceState({}, '', url.toString());
                    }}
                />
            </div>

            {/* <div class="flex flex-wrap gap-2 w-full lg:w-auto">
                <button class="flex items-center gap-2 px-3 py-2.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700">
                    <span class="material-symbols-outlined text-[18px] text-gray-400">category</span>
                    Category
                    <span class="material-symbols-outlined text-[18px] text-gray-400">expand_more</span>
                </button>
                <button class="flex items-center gap-2 px-3 py-2.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700">
                    <span class="material-symbols-outlined text-[18px] text-gray-400">filter_alt</span>
                    Status
                    <span class="material-symbols-outlined text-[18px] text-gray-400">expand_more</span>
                </button>
                <button class="flex items-center gap-2 px-3 py-2.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700">
                    <span class="material-symbols-outlined text-[18px] text-gray-400">calendar_today</span>
                    Last 30 Days
                    <span class="material-symbols-outlined text-[18px] text-gray-400">expand_more</span>
                </button>
            </div> */}
        </div>
    );
};

export default FilterBar;

