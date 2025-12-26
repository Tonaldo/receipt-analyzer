import type { Component } from 'solid-js';
import { createSignal, onMount, createEffect } from 'solid-js';
import Dashboard from './components/Dashboard';
import UploadReceipt from './components/UploadReceipt';
import Receipts from './components/Receipts';
import ReceiptDetail from './components/ReceiptDetail';
import { useReceiptsStore } from './lib/receiptsStore';

type View = 'dashboard' | 'upload' | 'receipts' | 'receipt-detail';

const App: Component = () => {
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
    const receiptMatch = path.match(/^\/receipts\/(.+)$/);

    if (receiptMatch) {
      setReceiptId(receiptMatch[1]);
      setCurrentView('receipt-detail');
    } else if (path === '/receipts' || path.startsWith('/receipts')) {
      setCurrentView('receipts');
      setReceiptId(null);
    } else if (path === '/upload') {
      setCurrentView('upload');
      setReceiptId(null);
    } else {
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
      window.history.pushState({}, '', '/upload');
      setCurrentView('upload');
      setReceiptId(null);
    } else if (view === 'receipts') {
      const url = searchQuery ? `/receipts?search=${encodeURIComponent(searchQuery)}` : '/receipts';
      window.history.pushState({}, '', url);
      setCurrentView('receipts');
      setReceiptId(null);
    } else if (view === 'receipt-detail' && id) {
      window.history.pushState({}, '', `/receipts/${id}`);
      setCurrentView('receipt-detail');
      setReceiptId(id);
    } else if (view === 'dashboard') {
      window.history.pushState({}, '', '/');
      setCurrentView('dashboard');
      setReceiptId(null);
    }
  };

  return (
    <>
      {currentView() === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
      {currentView() === 'upload' && <UploadReceipt onNavigate={handleNavigate} />}
      {currentView() === 'receipts' && <Receipts onNavigate={handleNavigate} />}
      {currentView() === 'receipt-detail' && receiptId() && (
        <ReceiptDetail receiptId={receiptId()!} onNavigate={handleNavigate} />
      )}
    </>
  );
};

export default App;
