const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://xb1lnsps2e.execute-api.us-east-1.amazonaws.com/dev';

export interface Receipt {
    id: string;
    clientId: string;
    fileName: string;
    fileUrl?: string;
    status: 'uploaded' | 'processing' | 'done' | 'error';
    createdAt: string;
    updatedAt: string;
    analysis?: ReceiptAnalysis;
    error?: string;
}

export interface ReceiptAnalysis {
    vendor?: string;
    date?: string;
    total?: number;
    vat?: number;
    items?: ReceiptItem[];
    rawText?: string;
    confidence?: number;
}

export interface ReceiptItem {
    description: string;
    quantity?: number;
    price?: number;
}

function getClientId(): string {
    let clientId = localStorage.getItem('receipt-analyzer-client-id');
    if (!clientId) {
        clientId = `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('receipt-analyzer-client-id', clientId);
    }
    return clientId;
}

export async function uploadReceipt(file: File): Promise<Receipt> {
    const clientId = getClientId();

    const arrayBuffer = await file.arrayBuffer();
    const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

    const response = await fetch(`${API_BASE_URL}/receipts/process`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            clientId,
            fileName: file.name,
            fileBuffer: base64,
            contentType: file.type || 'image/jpeg',
        }),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Upload failed' }));
        throw new Error(error.error || `Upload failed: ${response.statusText}`);
    }

    return response.json();
}

export interface GetReceiptsResponse {
    receipts: Receipt[];
    totalSpent: number;
}

export async function getReceipts(): Promise<GetReceiptsResponse> {
    const clientId = getClientId();
    const response = await fetch(`${API_BASE_URL}/receipts?clientId=${encodeURIComponent(clientId)}`);

    if (!response.ok) {
        throw new Error(`Failed to fetch receipts: ${response.statusText}`);
    }

    const data = await response.json();

    // Handle both old format (array) and new format (object)
    if (Array.isArray(data)) {
        // Backward compatibility: calculate totalSpent from array
        const totalSpent = data.reduce((sum, receipt) => {
            return sum + (receipt.analysis?.total || 0);
        }, 0);
        return { receipts: data, totalSpent };
    }

    return data;
}

export async function getReceipt(receiptId: string): Promise<Receipt> {
    const clientId = getClientId();
    const response = await fetch(`${API_BASE_URL}/receipts/${receiptId}?clientId=${encodeURIComponent(clientId)}`);

    if (!response.ok) {
        throw new Error(`Failed to fetch receipt: ${response.statusText}`);
    }

    return response.json();
}

export async function updateReceipt(receiptId: string, analysis: ReceiptAnalysis): Promise<Receipt> {
    const clientId = getClientId();
    const response = await fetch(`${API_BASE_URL}/receipts/${receiptId}?clientId=${encodeURIComponent(clientId)}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ analysis }),
    });

    if (!response.ok) {
        throw new Error(`Failed to update receipt: ${response.statusText}`);
    }

    return response.json();
}

// src/lib/api.ts
export async function downloadReceiptPdf(receiptId: string): Promise<void> {
    const clientId = getClientId();
    const response = await fetch(
        `${API_BASE_URL}/receipts/${receiptId}/pdf?clientId=${clientId}`
    );
    if (!response.ok) {
        throw new Error(`Failed to generate PDF: ${response.statusText}`);
    }

    const data = await response.json();
    window.open(data.pdfUrl, '_blank');
}