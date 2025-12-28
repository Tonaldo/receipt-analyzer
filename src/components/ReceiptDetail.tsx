import type { Component } from 'solid-js';
import { createSignal, onMount, createEffect } from 'solid-js';
import { Switch, Match } from 'solid-js';
import Sidebar from './Sidebar';
import { downloadReceiptPdf, getReceipt, updateReceipt, deleteReceipt, type Receipt, type ReceiptAnalysis, type ReceiptItem } from '../lib/api';
import { useReceiptsStore, extractDateAndTime } from '../lib/receiptsStore';

interface ReceiptDetailProps {
    receiptId: string;
    onNavigate?: (view: string) => void;
    onLogout?: () => void;
}

const ReceiptDetail: Component<ReceiptDetailProps> = (props) => {
    const [receipt, setReceipt] = createSignal<Receipt | null>(null);
    const [loading, setLoading] = createSignal(false);
    const [error, setError] = createSignal<string | null>(null);
    const [saving, setSaving] = createSignal(false);
    const [downloadingPdf, setDownloadingPdf] = createSignal(false);
    const [zoom, setZoom] = createSignal(1);
    const [showAiAlert, setShowAiAlert] = createSignal(true);

    const { updateReceipt: updateStoreReceipt, refreshReceipts } = useReceiptsStore();

    const [vendor, setVendor] = createSignal('');
    const [date, setDate] = createSignal('');
    const [total, setTotal] = createSignal(0);
    const [tax, setTax] = createSignal(0);
    const [category, setCategory] = createSignal('Uncategorized');
    const [tags, setTags] = createSignal<string[]>([]);
    const [newTag, setNewTag] = createSignal('');
    const [lineItems, setLineItems] = createSignal<ReceiptItem[]>([]);

    onMount(() => {
        loadReceipt();
    });

    createEffect(() => {
        const currentReceipt = receipt();
        if (currentReceipt) {
            setVendor(currentReceipt.analysis?.vendor || '');
            setDate(currentReceipt.analysis?.date || currentReceipt.createdAt.split('T')[0]);
            setTotal(currentReceipt.analysis?.total || 0);
            setTax(currentReceipt.analysis?.vat || 0);
            setLineItems(currentReceipt.analysis?.items || []);
        }
    });

    const loadReceipt = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getReceipt(props.receiptId);
            setReceipt(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load receipt');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        const currentReceipt = receipt();
        if (!currentReceipt) return;

        setSaving(true);
        try {
            const analysis: ReceiptAnalysis = {
                vendor: vendor(),
                date: date(),
                total: total(),
                vat: tax(),
                items: lineItems(),
            };

            const updated = await updateReceipt(props.receiptId, analysis);
            setReceipt(updated);
            updateStoreReceipt(updated);
            alert('Receipt saved successfully');
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to save receipt');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this receipt?')) return;

        try {
            await deleteReceipt(props.receiptId);
            await refreshReceipts();
            props.onNavigate?.('receipts');
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to delete receipt');
        }
    };

    const handleDownloadPdf = async () => {
        setDownloadingPdf(true);
        try {
            await downloadReceiptPdf(props.receiptId);
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to download PDF');
        } finally {
            setDownloadingPdf(false);
        }
    };

    const handleAddTag = () => {
        const tag = newTag().trim();
        if (tag && !tags().includes(tag)) {
            setTags([...tags(), tag]);
            setNewTag('');
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        setTags(tags().filter(t => t !== tagToRemove));
    };

    const handleAddLineItem = () => {
        setLineItems([...lineItems(), { description: '', quantity: 1, price: 0 }]);
    };

    const handleRemoveLineItem = (index: number) => {
        setLineItems(lineItems().filter((_, i) => i !== index));
    };

    const handleLineItemChange = (index: number, field: keyof ReceiptItem, value: string | number) => {
        setLineItems(items => items.map((item, i) =>
            i === index ? { ...item, [field]: value } : item
        ));
    };

    const calculateSubtotal = () => {
        return lineItems().reduce((sum, item) => {
            const qty = item.quantity || 1;
            const price = item.price || 0;
            return sum + (qty * price);
        }, 0);
    };

    const getStatusBadge = () => {
        const status = receipt()?.status;
        if (status === 'done') {
            return { text: 'Approved', bg: 'bg-green-50', textColor: 'text-green-700', border: 'border-green-200' };
        } else if (status === 'error') {
            return { text: 'Review Needed', bg: 'bg-red-50', textColor: 'text-red-700', border: 'border-red-200' };
        } else {
            return { text: 'Processing', bg: 'bg-blue-50', textColor: 'text-blue-700', border: 'border-blue-200' };
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const formatDateTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <Switch>
            <Match when={loading()}>
                <div class="bg-background-light text-text-main font-display overflow-hidden h-screen flex">
                    <Sidebar currentView="receipts" onNavigate={props.onNavigate} />
                    <main class="flex-1 flex items-center justify-center">
                        <div class="flex flex-col items-center gap-4">
                            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                            <p class="text-gray-500">Loading receipt...</p>
                        </div>
                    </main>
                </div>
            </Match>

            <Match when={error() || !receipt()}>
                <div class="bg-background-light text-text-main font-display overflow-hidden h-screen flex">
                    <Sidebar currentView="receipts" onNavigate={props.onNavigate} />
                    <main class="flex-1 flex items-center justify-center">
                        <div class="text-center">
                            <p class="text-red-600 mb-4">{error() || 'Receipt not found'}</p>
                            <button
                                class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-600"
                                onClick={() => props.onNavigate?.('receipts')}
                            >
                                Back to Receipts
                            </button>
                        </div>
                    </main>
                </div>
            </Match>

            <Match when={!loading() && !error() && receipt()}>
                {(() => {
                    const currentReceipt = receipt()!;
                    const statusBadge = getStatusBadge();
                    const { date: receiptDate, time: extractedTime } = extractDateAndTime(currentReceipt.analysis?.date || '');
                    const formattedDate = receiptDate.toISOString().split('T')[0];

                    return (
                        <div class="bg-background-light text-text-main font-display overflow-hidden h-screen flex relative">
                            <Sidebar currentView="receipts" onNavigate={props.onNavigate} onLogout={props.onLogout} />

                            <main class="flex-1 flex flex-col px-3 sm:px-4 md:px-6 lg:px-10 py-4 sm:py-6 max-w-[1440px] mx-auto w-full overflow-y-auto pb-20 lg:pb-6">
                                <div class="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
                                    <div class="flex flex-wrap gap-1.5 sm:gap-2 items-center text-xs sm:text-sm">
                                        <button
                                            class="text-[#617589] font-medium leading-normal hover:underline"
                                            onClick={() => props.onNavigate?.('receipts')}
                                        >
                                            Receipts
                                        </button>
                                        <span class="text-[#617589] font-medium leading-normal">/</span>
                                        <span class="text-[#111418] font-medium leading-normal truncate max-w-[200px] sm:max-w-none">
                                            {vendor() || currentReceipt.fileName}
                                        </span>
                                    </div>

                                    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 sm:gap-4">
                                        <div class="flex flex-col gap-1 min-w-0 flex-1">
                                            <div class="flex flex-wrap items-center gap-2 sm:gap-3">
                                                <h1 class="text-[#111418] tracking-tight text-xl sm:text-2xl lg:text-3xl font-bold leading-tight break-words">
                                                    {vendor() || currentReceipt.fileName}
                                                </h1>
                                                <span class={`px-2 sm:px-2.5 py-0.5 rounded-full ${statusBadge.bg} ${statusBadge.textColor} text-xs font-semibold border ${statusBadge.border} flex-shrink-0`}>
                                                    {statusBadge.text}
                                                </span>
                                            </div>
                                            <p class="text-[#617589] text-xs sm:text-sm font-normal">
                                                Processed on {formatDateTime(currentReceipt.createdAt)}
                                            </p>
                                        </div>

                                        <div class="flex flex-wrap gap-2 sm:gap-3">
                                            <button
                                                class="flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 transition-colors text-xs sm:text-sm font-medium"
                                                onClick={handleDelete}
                                            >
                                                <span class="material-symbols-outlined text-[16px] sm:text-[18px]">delete</span>
                                                <span class="hidden sm:inline">Delete</span>
                                            </button>
                                            <button
                                                class="flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg border border-[#dce0e5] bg-white text-[#111418] hover:bg-gray-50 transition-colors text-xs sm:text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                                onClick={handleDownloadPdf}
                                                disabled={downloadingPdf()}
                                            >
                                                {downloadingPdf() ? (
                                                    <>
                                                        <div class="animate-spin rounded-full h-4 w-4 border-2 border-[#111418] border-t-transparent"></div>
                                                        <span class="hidden sm:inline">Generating...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span class="material-symbols-outlined text-[16px] sm:text-[18px]">download</span>
                                                        <span class="hidden sm:inline">PDF</span>
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                class="flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 rounded-lg bg-primary text-white hover:bg-blue-600 transition-colors text-xs sm:text-sm font-medium shadow-sm shadow-blue-500/30 disabled:opacity-50"
                                                onClick={handleSave}
                                                disabled={saving()}
                                            >
                                                <span class="material-symbols-outlined text-[16px] sm:text-[18px]">save</span>
                                                <span class="hidden xs:inline">{saving() ? 'Saving...' : 'Save Changes'}</span>
                                                <span class="xs:hidden">Save</span>
                                            </button>
                                        </div>
                                    </div>

                                    {showAiAlert() && (
                                        <div class="flex items-start gap-2 sm:gap-3 p-3 sm:p-4 rounded-lg bg-blue-50 border border-blue-100 text-blue-900 mt-2">
                                            <span class="material-symbols-outlined text-primary mt-0.5 text-[18px] sm:text-[20px] flex-shrink-0">auto_awesome</span>
                                            <div class="flex-1 min-w-0">
                                                <p class="text-xs sm:text-sm font-medium">Data extracted by AI</p>
                                                <p class="text-xs sm:text-sm opacity-90">
                                                    Please verify the extracted amounts and vendor details before approving. Fields with low confidence are highlighted.
                                                </p>
                                            </div>
                                            <button
                                                class="text-blue-500 hover:text-blue-700 flex-shrink-0"
                                                onClick={() => setShowAiAlert(false)}
                                            >
                                                <span class="material-symbols-outlined text-[18px] sm:text-[20px]">close</span>
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div class="flex flex-col gap-4 sm:gap-6">
                                    <div class="grid lg:grid-cols-2 gap-4 sm:gap-6 items-start">
                                        <div class="lg:sticky lg:top-24 flex flex-col h-[400px] sm:h-[500px] md:h-[600px] lg:h-[calc(100vh-140px)] rounded-xl border border-[#e5e7eb] bg-white overflow-hidden shadow-sm">
                                            <div class="flex items-center justify-between px-3 sm:px-4 py-2 sm:py-3 border-b border-[#e5e7eb]">
                                                <h3 class="font-semibold text-[#111418] text-sm sm:text-base">Original Receipt</h3>
                                                <div class="flex items-center gap-1 sm:gap-2">
                                                    <button
                                                        class="p-1 sm:p-1.5 rounded hover:bg-gray-100 text-[#617589]"
                                                        title="Zoom Out"
                                                        onClick={() => setZoom(Math.max(0.5, zoom() - 0.1))}
                                                    >
                                                        <span class="material-symbols-outlined text-[18px] sm:text-[20px]">remove</span>
                                                    </button>
                                                    <button
                                                        class="p-1 sm:p-1.5 rounded hover:bg-gray-100 text-[#617589]"
                                                        title="Zoom In"
                                                        onClick={() => setZoom(Math.min(2, zoom() + 0.1))}
                                                    >
                                                        <span class="material-symbols-outlined text-[18px] sm:text-[20px]">add</span>
                                                    </button>
                                                    <button
                                                        class="p-1 sm:p-1.5 rounded hover:bg-gray-100 text-[#617589]"
                                                        title="Expand"
                                                    >
                                                        <span class="material-symbols-outlined text-[18px] sm:text-[20px]">open_in_full</span>
                                                    </button>
                                                </div>
                                            </div>

                                            <div class="relative flex-1 bg-gray-100 overflow-auto custom-scrollbar flex justify-center items-start p-3 sm:p-4 md:p-6">
                                                {currentReceipt.fileUrl ? (
                                                    <img
                                                        alt="Receipt image"
                                                        class="max-w-full shadow-lg opacity-90 transition-transform duration-200"
                                                        src={currentReceipt.fileUrl}
                                                        style={{ transform: `scale(${zoom()})` }}
                                                    />
                                                ) : (
                                                    <div class="flex items-center justify-center h-full text-gray-400">
                                                        <div class="text-center">
                                                            <span class="material-symbols-outlined text-6xl mb-2">receipt_long</span>
                                                            <p>No image available</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div class="flex flex-col gap-4 sm:gap-6">
                                            <div class="p-4 sm:p-6 rounded-xl border border-[#e5e7eb] bg-white shadow-sm">
                                                <h3 class="text-base sm:text-lg font-bold text-[#111418] mb-4 sm:mb-5">General Information</h3>
                                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                                                    <div class="flex flex-col gap-1.5">
                                                        <label class="text-xs font-medium text-[#617589] uppercase tracking-wide">Vendor</label>
                                                        <div class="relative">
                                                            <span class="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-[20px]">storefront</span>
                                                            <input
                                                                class="w-full pl-10 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-[#111418] focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow outline-none text-sm font-medium"
                                                                type="text"
                                                                value={vendor()}
                                                                onInput={(e) => setVendor(e.currentTarget.value)}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div class="flex flex-col gap-1.5">
                                                        <label class="text-xs font-medium text-[#617589] uppercase tracking-wide">Date</label>
                                                        <div class="relative">
                                                            <span class="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-[20px]">calendar_today</span>
                                                            <input
                                                                class="w-full pl-10 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-[#111418] focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow outline-none text-sm font-medium"
                                                                type="date"
                                                                value={formattedDate}
                                                                onInput={(e) => setDate(e.currentTarget.value)}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div class="flex flex-col gap-1.5">
                                                        <label class="text-xs font-medium text-[#617589] uppercase tracking-wide">Time</label>
                                                        <div class="relative">
                                                            <span class="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-[20px]">calendar_today</span>
                                                            <input
                                                                class="w-full pl-10 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-[#111418] focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow outline-none text-sm font-medium"
                                                                type="time"
                                                                value={extractedTime}
                                                                onInput={(e) => setDate(e.currentTarget.value)}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div class="flex flex-col gap-1.5">
                                                        <label class="text-xs font-medium text-[#617589] uppercase tracking-wide">Total Amount</label>
                                                        <div class="relative group">
                                                            <span class="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-[20px]">euro_symbol</span>
                                                            <input
                                                                class="w-full pl-10 pr-3 py-2 bg-blue-50/50 border border-blue-200 rounded-lg text-[#111418] font-bold text-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow outline-none"
                                                                step="0.01"
                                                                type="number"
                                                                value={total()}
                                                                onInput={(e) => setTotal(parseFloat(e.currentTarget.value) || 0)}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div class="flex flex-col gap-1.5 relative">
                                                        <label class="text-xs font-medium text-[#617589] uppercase tracking-wide flex items-center gap-1">
                                                            Tax Amount
                                                            <span class="size-2 bg-amber-400 rounded-full animate-pulse" title="Low confidence extraction"></span>
                                                        </label>
                                                        <div class="relative">
                                                            <span class="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-[20px]">percent</span>
                                                            <input
                                                                class="w-full pl-10 pr-3 py-2 bg-amber-50 border border-amber-300 rounded-lg text-[#111418] focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-shadow outline-none text-sm font-medium"
                                                                step="0.01"
                                                                type="number"
                                                                value={tax()}
                                                                onInput={(e) => setTax(parseFloat(e.currentTarget.value) || 0)}
                                                            />
                                                            <span class="absolute right-3 top-2 text-xs text-amber-600 bg-amber-100 px-2 py-1 rounded">Verify</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div class="p-4 sm:p-6 rounded-xl border border-[#e5e7eb] bg-white shadow-sm">
                                                <h3 class="text-base sm:text-lg font-bold text-[#111418] mb-4 sm:mb-5">Categorization</h3>
                                                <div class="grid grid-cols-1 gap-4 sm:gap-5">
                                                    <div class="flex flex-col gap-1.5">
                                                        <label class="text-xs font-medium text-[#617589] uppercase tracking-wide">Category</label>
                                                        <div class="relative">
                                                            <span class="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-[20px]">folder</span>
                                                            <select
                                                                class="w-full pl-10 pr-8 py-2 bg-white border border-gray-300 rounded-lg text-[#111418] focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow outline-none text-sm font-medium appearance-none"
                                                                value={category()}
                                                                onChange={(e) => setCategory(e.currentTarget.value)}
                                                            >
                                                                <option>Office Supplies</option>
                                                                <option>Meals & Entertainment</option>
                                                                <option>Travel</option>
                                                                <option>Utilities</option>
                                                                <option>Uncategorized</option>
                                                            </select>
                                                            <span class="material-symbols-outlined absolute right-3 top-2.5 text-gray-400 pointer-events-none text-[20px]">expand_more</span>
                                                        </div>
                                                    </div>

                                                    <div class="flex flex-col gap-1.5">
                                                        <label class="text-xs font-medium text-[#617589] uppercase tracking-wide">Project Tags</label>
                                                        <div class="p-2 w-full bg-white border border-gray-300 rounded-lg min-h-[46px] flex flex-wrap gap-2">
                                                            {tags().map(tag => (
                                                                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#f0f2f4] text-xs font-medium text-[#111418]">
                                                                    {tag}
                                                                    <button
                                                                        class="hover:text-red-500"
                                                                        onClick={() => handleRemoveTag(tag)}
                                                                    >
                                                                        <span class="material-symbols-outlined text-[14px]">close</span>
                                                                    </button>
                                                                </span>
                                                            ))}
                                                            <input
                                                                class="text-sm bg-transparent border-none focus:ring-0 p-0 text-[#111418] placeholder:text-gray-400 min-w-[60px]"
                                                                placeholder="+ Add tag"
                                                                type="text"
                                                                value={newTag()}
                                                                onInput={(e) => setNewTag(e.currentTarget.value)}
                                                                onKeyPress={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        e.preventDefault();
                                                                        handleAddTag();
                                                                    }
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div class="flex flex-col gap-2 text-xs text-[#617589] px-1">
                                                <p>Created: {formatDateTime(currentReceipt.createdAt)}</p>
                                                <p>Last edited: {formatDateTime(currentReceipt.updatedAt)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="rounded-xl border border-[#e5e7eb] bg-white shadow-sm overflow-hidden flex flex-col w-full">
                                        <div class="p-4 sm:p-6 pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4">
                                            <h3 class="text-base sm:text-lg font-bold text-[#111418]">Line Items</h3>
                                            <button
                                                class="text-xs sm:text-sm font-medium text-primary hover:text-blue-600 flex items-center gap-1 self-start sm:self-auto"
                                                onClick={handleAddLineItem}
                                            >
                                                <span class="material-symbols-outlined text-[16px] sm:text-[18px]">add_circle</span> <span>Add Item</span>
                                            </button>
                                        </div>

                                        <div class="overflow-x-auto w-full">
                                            <table class="w-full text-left border-collapse">
                                                <thead>
                                                    <tr class="border-b border-[#e5e7eb] bg-[#f9fafb]">
                                                        <th class="py-2 sm:py-3 px-3 sm:px-6 text-xs font-semibold text-[#617589] uppercase tracking-wide">Description</th>
                                                        <th class="py-2 sm:py-3 px-3 sm:px-6 text-xs font-semibold text-[#617589] uppercase tracking-wide w-20 sm:w-24">Qty</th>
                                                        <th class="py-2 sm:py-3 px-3 sm:px-6 text-xs font-semibold text-[#617589] uppercase tracking-wide w-24 sm:w-32">Price</th>
                                                        <th class="py-2 sm:py-3 px-3 sm:px-6 text-xs font-semibold text-[#617589] uppercase tracking-wide w-24 sm:w-32 text-right">Total</th>
                                                        <th class="py-2 sm:py-3 px-2 sm:px-4 w-8 sm:w-10"></th>
                                                    </tr>
                                                </thead>
                                                <tbody class="divide-y divide-[#e5e7eb]">
                                                    {lineItems().map((item, index) => (
                                                        <tr class="group hover:bg-gray-50 transition-colors">
                                                            <td class="py-2 sm:py-3 px-3 sm:px-6">
                                                                <input
                                                                    class="w-full bg-transparent border-none p-0 focus:ring-0 text-xs sm:text-sm text-[#111418] font-medium"
                                                                    type="text"
                                                                    value={item.description || ''}
                                                                    onInput={(e) => handleLineItemChange(index, 'description', e.currentTarget.value)}
                                                                />
                                                            </td>
                                                            <td class="py-2 sm:py-3 px-3 sm:px-6">
                                                                <input
                                                                    class="w-full bg-transparent border-none p-0 focus:ring-0 text-xs sm:text-sm text-[#617589]"
                                                                    type="number"
                                                                    value={item.quantity || 1}
                                                                    onInput={(e) => handleLineItemChange(index, 'quantity', parseInt(e.currentTarget.value) || 1)}
                                                                />
                                                            </td>
                                                            <td class="py-2 sm:py-3 px-3 sm:px-6">
                                                                <input
                                                                    class="w-full bg-transparent border-none p-0 focus:ring-0 text-xs sm:text-sm text-[#617589]"
                                                                    step="0.01"
                                                                    type="number"
                                                                    value={item.price || 0}
                                                                    onInput={(e) => handleLineItemChange(index, 'price', parseFloat(e.currentTarget.value) || 0)}
                                                                />
                                                            </td>
                                                            <td class="py-2 sm:py-3 px-3 sm:px-6 text-right text-xs sm:text-sm font-medium text-[#111418]">
                                                                ${((item.quantity || 1) * (item.price || 0)).toFixed(2)}
                                                            </td>
                                                            <td class="py-2 sm:py-3 px-2 sm:px-4 text-center">
                                                                <button
                                                                    class="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity"
                                                                    onClick={() => handleRemoveLineItem(index)}
                                                                >
                                                                    <span class="material-symbols-outlined text-[16px] sm:text-[18px]">delete</span>
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                                <tfoot>
                                                    <tr class="bg-gray-50 border-t border-[#e5e7eb]">
                                                        <td class="py-2 sm:py-3 px-3 sm:px-6 text-xs sm:text-sm font-medium text-right text-[#617589]" colspan="3">Subtotal</td>
                                                        <td class="py-2 sm:py-3 px-3 sm:px-6 text-xs sm:text-sm font-bold text-right text-[#111418]">${calculateSubtotal().toFixed(2)}</td>
                                                        <td></td>
                                                    </tr>
                                                </tfoot>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </main>

                            <div class="lg:hidden fixed bottom-0 left-0 right-0 w-full p-3 sm:p-4 bg-white border-t border-gray-200 z-50 flex gap-2 sm:gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
                                <button
                                    class="flex-1 py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg border border-gray-300 text-[#111418] font-medium text-xs sm:text-sm"
                                    onClick={() => props.onNavigate?.('receipts')}
                                >
                                    Cancel
                                </button>
                                <button
                                    class="flex-1 py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg bg-primary text-white font-bold text-xs sm:text-sm disabled:opacity-50"
                                    onClick={handleSave}
                                    disabled={saving()}
                                >
                                    {saving() ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </div>
                    );
                })()}
            </Match>
        </Switch>
    );
};

export default ReceiptDetail;
