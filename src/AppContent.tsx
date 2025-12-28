import type { Component } from 'solid-js';
import { createSignal, onMount } from 'solid-js';
import Dashboard from './components/Dashboard';
import UploadReceipt from './components/UploadReceipt';
import Receipts from './components/Receipts';
import ReceiptDetail from './components/ReceiptDetail';
import { useReceiptsStore } from './lib/receiptsStore';

type View = 'dashboard' | 'upload' | 'receipts' | 'receipt-detail';

const AppContent: Component = () => {
    const [currentView, setCurrentView] = createSignal<View>('dashboard');
    const [receiptId, setReceiptId] = createSignal<string | null>(null);
    const { loadReceipts } = useReceiptsStore();

    // Load receipts when app starts
    onMount(() => {
        loadReceipts();
        // Check URL for receipt ID
        checkUrl();
        // Listen for URL changes
        window.addEventListener('popstate', checkUrl);
    });

    const checkUrl = () => {
        const path = window.location.pathname;
        // Remove /app prefix, if path is exactly /app, treat as /
        const pathWithoutApp = path === '/app' ? '/' : path.replace(/^\/app/, '') || '/';
        const receiptMatch = pathWithoutApp.match(/^\/receipts\/(.+)$/);

        if (receiptMatch) {
            setReceiptId(receiptMatch[1]);
            setCurrentView('receipt-detail');
        } else if (pathWithoutApp === '/receipts' || pathWithoutApp.startsWith('/receipts')) {
            setCurrentView('receipts');
            setReceiptId(null);
        } else if (pathWithoutApp === '/upload') {
            setCurrentView('upload');
            setReceiptId(null);
        } else {
            // Default to dashboard for /app or /app/
            setCurrentView('dashboard');
            setReceiptId(null);
        }
    };

    const getSearchQueryFromUrl = () => {
        const params = new URLSearchParams(window.location.search);
        return params.get('search') || '';
    };

    const handleNavigate = (view: string, id?: string, searchQuery?: string) => {
        if (view === 'upload') {
            window.history.pushState({}, '', '/app/upload');
            setCurrentView('upload');
            setReceiptId(null);
        } else if (view === 'receipts') {
            const url = searchQuery ? `/app/receipts?search=${encodeURIComponent(searchQuery)}` : '/app/receipts';
            window.history.pushState({}, '', url);
            setCurrentView('receipts');
            setReceiptId(null);
            loadReceipts(true);
        } else if (view === 'receipt-detail' && id) {
            window.history.pushState({}, '', `/app/receipts/${id}`);
            setCurrentView('receipt-detail');
            setReceiptId(id);
        } else if (view === 'dashboard') {
            window.history.pushState({}, '', '/app');
            setCurrentView('dashboard');
            setReceiptId(null);
        }
    };

    const handleLogout = () => {
        // Use replace instead of href to prevent back button issues
        window.location.replace('/');
    };

    return (
        <>
            {currentView() === 'dashboard' && <Dashboard onNavigate={handleNavigate} onLogout={handleLogout} />}
            {currentView() === 'upload' && <UploadReceipt onNavigate={handleNavigate} onLogout={handleLogout} />}
            {currentView() === 'receipts' && <Receipts onNavigate={handleNavigate} onLogout={handleLogout} />}
            {currentView() === 'receipt-detail' && receiptId() && (
                <ReceiptDetail receiptId={receiptId()!} onNavigate={handleNavigate} onLogout={handleLogout} />
            )}
        </>
    );
};

export default AppContent;

