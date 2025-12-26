import type { Component } from 'solid-js';
import { createSignal } from 'solid-js';

interface HeaderProps {
    title?: string;
    onUploadClick?: () => void;
    searchQuery?: string;
    onSearchChange?: (query: string) => void;
    onSearchSubmit?: (query: string) => void;
}

const Header: Component<HeaderProps> = (props) => {
    const [localSearchQuery, setLocalSearchQuery] = createSignal(props.searchQuery || '');
    const [isFocused, setIsFocused] = createSignal(false);

    const handleInput = (e: Event) => {
        const value = (e.target as HTMLInputElement).value;
        setLocalSearchQuery(value);
        props.onSearchChange?.(value);
    };

    const handleKeyPress = (e: KeyboardEvent) => {
        if (e.key === 'Enter' && localSearchQuery().trim()) {
            props.onSearchSubmit?.(localSearchQuery().trim());
        }
    };

    return (
        <header class="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 lg:px-8 shrink-0 z-10 shadow-sm">
            <h2 class="text-xl md:text-2xl font-bold text-[#111418] tracking-tight">{props.title || 'Dashboard'}</h2>
            <div class="flex items-center gap-3 md:gap-4 flex-1 max-w-2xl justify-end">
                <div class={`hidden md:flex w-full max-w-md h-11 items-center rounded-xl bg-gray-50 border transition-all duration-200 ${isFocused()
                    ? 'border-primary shadow-md shadow-primary/10 bg-white'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-100/50'
                    }`}>
                    <div class={`px-3.5 flex items-center justify-center transition-colors ${isFocused() ? 'text-primary' : 'text-gray-400'
                        }`}>
                        <span class="material-symbols-outlined text-[20px]">search</span>
                    </div>
                    <input
                        class="w-full bg-transparent border-none text-sm text-[#111418] placeholder-gray-400 focus:outline-none focus:ring-0"
                        placeholder="Search receipts, vendors, items..."
                        type="text"
                        value={localSearchQuery()}
                        onInput={handleInput}
                        onKeyPress={handleKeyPress}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                    />
                    {localSearchQuery() && (
                        <button
                            class="px-2 text-gray-400 hover:text-gray-600 transition-colors"
                            onClick={() => {
                                setLocalSearchQuery('');
                                props.onSearchChange?.('');
                            }}
                        >
                            <span class="material-symbols-outlined text-[18px]">close</span>
                        </button>
                    )}
                </div>
                <button
                    class="flex items-center justify-center gap-2 h-10 px-4 bg-primary hover:bg-blue-600 text-white rounded-lg shadow-sm shadow-blue-500/20 transition-all cursor-pointer active:scale-95 transform duration-100 font-medium text-sm"
                    onClick={props.onUploadClick}
                >
                    <span class="material-symbols-outlined text-[20px]">cloud_upload</span>
                    <span class="hidden sm:inline">Upload Receipt</span>
                </button>
            </div>
        </header>
    );
};

export default Header;

