import { createSignal } from 'solid-js';
import { getReceipts, type Receipt } from './api';
import type { ReceiptData } from '../components/ReceiptRow';

const STORAGE_KEY = 'receipt-analyzer-receipts';
const STORAGE_TIMESTAMP_KEY = 'receipt-analyzer-receipts-timestamp';
const STORAGE_TOTAL_SPENT_KEY = 'receipt-analyzer-total-spent';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes


export function extractDateAndTime(date: string): { date: Date, time: string } {
    let receiptDate: Date;
    let extractedTime: string = '';

    if (date) {
        // Parse date and time from a string like "20/12/2025 17:05"
        const d = date;
        const [datePart, timePart] = d.split(' ');

        // datePart: "20/12/2025"; timePart: "17:05" (optional)
        if (datePart) {
            // Convert "20/12/2025" -> "2025-12-20"
            const [day, month, year] = datePart.split('/');
            if (day && month && year) {
                receiptDate = new Date(`${year}-${month}-${day}${timePart ? "T" + timePart : ""}`);
                if (timePart) extractedTime = timePart;
            } else {
                receiptDate = new Date();
            }
        } else {
            receiptDate = new Date();
        }
    } else {
        receiptDate = new Date();
    }
    return { date: receiptDate, time: extractedTime };
}

function convertReceiptToReceiptData(receipt: Receipt): ReceiptData {
    const { date, time } = extractDateAndTime(receipt.analysis?.date || '');

    const merchant = receipt.analysis?.vendor || 'Unknown Merchant';
    const merchantInitials = merchant
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);

    const amount = receipt.analysis?.total
        ? `€${receipt.analysis.total.toFixed(2)}`
        : '€0.00';

    // Map status
    let status: 'approved' | 'processing' | 'rejected';
    if (receipt.status === 'done') {
        status = 'approved';
    } else if (receipt.status === 'error') {
        status = 'rejected';
    } else {
        status = 'processing';
    }

    // Category (could be enhanced later)
    const category = 'General';
    const categoryColor = 'bg-gray-100 text-gray-800';

    return {
        id: receipt.id,
        receiptNumber: receipt.id.substring(0, 8),
        merchant,
        merchantInitials,
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: time ? time : '',
        category,
        categoryColor,
        amount,
        status,
        items: receipt.analysis?.items || [],
        rawReceipt: receipt,
    };
}

function loadReceiptsFromStorage(): { receipts: ReceiptData[], totalSpent: number } {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const timestamp = localStorage.getItem(STORAGE_TIMESTAMP_KEY);
        const storedTotalSpent = localStorage.getItem(STORAGE_TOTAL_SPENT_KEY);

        if (stored && timestamp) {
            const age = Date.now() - parseInt(timestamp, 10);
            if (age < CACHE_DURATION) {
                const receipts = JSON.parse(stored);
                const totalSpent = storedTotalSpent ? parseFloat(storedTotalSpent) : 0;
                return { receipts, totalSpent };
            }
        }
    } catch (error) {
        console.error('Failed to load receipts from storage:', error);
    }
    return { receipts: [], totalSpent: 0 };
}

function saveReceiptsToStorage(receipts: ReceiptData[], totalSpent: number) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(receipts));
        localStorage.setItem(STORAGE_TIMESTAMP_KEY, Date.now().toString());
        localStorage.setItem(STORAGE_TOTAL_SPENT_KEY, totalSpent.toString());
    } catch (error) {
        console.error('Failed to save receipts to storage:', error);
    }
}

const cachedData = loadReceiptsFromStorage();
const [receipts, setReceipts] = createSignal<ReceiptData[]>(cachedData.receipts);
const [totalSpent, setTotalSpent] = createSignal<number>(cachedData.totalSpent);
const [loading, setLoading] = createSignal(false);
const [error, setError] = createSignal<string | null>(null);

export function useReceiptsStore() {
    const loadReceipts = async (forceRefresh = false) => {
        // Use cache if available and not forcing refresh
        if (!forceRefresh) {
            const cached = loadReceiptsFromStorage();
            if (cached.receipts.length > 0) {
                setReceipts(cached.receipts);
                setTotalSpent(cached.totalSpent);
                return;
            }
        }

        setLoading(true);
        setError(null);

        try {
            const response = await getReceipts();
            console.log("RESPONSE", response);
            const convertedReceipts = response.receipts.map(convertReceiptToReceiptData);
            setReceipts(convertedReceipts);
            setTotalSpent(response.totalSpent);
            saveReceiptsToStorage(convertedReceipts, response.totalSpent);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to load receipts';
            setError(errorMessage);
            console.error('Failed to load receipts:', err);

            // Fallback to cached data if available
            const cached = loadReceiptsFromStorage();
            if (cached.receipts.length > 0) {
                setReceipts(cached.receipts);
                setTotalSpent(cached.totalSpent);
            }
        } finally {
            setLoading(false);
        }
    };

    const refreshReceipts = () => loadReceipts(true);

    const addReceipt = (receipt: Receipt) => {
        const converted = convertReceiptToReceiptData(receipt);
        setReceipts(prev => {
            const updated = [converted, ...prev];
            // Recalculate totalSpent when adding a receipt
            const newTotalSpent = updated.reduce((sum, r) => {
                const amount = parseFloat(r.amount.replace('€', '')) || 0;
                return sum + amount;
            }, 0);
            setTotalSpent(newTotalSpent);
            saveReceiptsToStorage(updated, newTotalSpent);
            return updated;
        });
    };

    const updateReceipt = (receipt: Receipt) => {
        const converted = convertReceiptToReceiptData(receipt);
        setReceipts(prev => {
            const updated = prev.map(r => r.id === receipt.id ? converted : r);
            // Recalculate totalSpent when updating a receipt
            const newTotalSpent = updated.reduce((sum, r) => {
                const amount = parseFloat(r.amount.replace('€', '')) || 0;
                return sum + amount;
            }, 0);
            setTotalSpent(newTotalSpent);
            saveReceiptsToStorage(updated, newTotalSpent);
            return updated;
        });
    };

    return {
        receipts,
        totalSpent,
        loading,
        error,
        loadReceipts,
        refreshReceipts,
        addReceipt,
        updateReceipt,
    };
}

