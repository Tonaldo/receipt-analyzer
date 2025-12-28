import { getUserDataFromStorage, getUserAttributes } from './auth';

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

async function getClientId(): Promise<string> {
    const cachedUserData = getUserDataFromStorage();
    if (cachedUserData?.sub) {
        return cachedUserData.sub;
    }

    const userData = await getUserAttributes();
    if (!userData || !userData.sub) {
        throw new Error('User not authenticated. Please log in.');
    }

    return userData.sub;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    const chunkSize = 8192;
    let binary = '';

    for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.slice(i, i + chunkSize);
        binary += String.fromCharCode.apply(null, Array.from(chunk));
    }

    return btoa(binary);
}

export async function uploadReceipt(file: File): Promise<Receipt> {
    const clientId = await getClientId();

    const arrayBuffer = await file.arrayBuffer();
    const base64 = arrayBufferToBase64(arrayBuffer);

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
    const clientId = await getClientId();
    const response = await fetch(`${API_BASE_URL}/receipts?clientId=${encodeURIComponent(clientId)}`);

    if (!response.ok) {
        throw new Error(`Failed to fetch receipts: ${response.statusText}`);
    }

    const data = await response.json();

    if (Array.isArray(data)) {
        const totalSpent = data.reduce((sum, receipt) => {
            return sum + (receipt.analysis?.total || 0);
        }, 0);
        return { receipts: data, totalSpent };
    }

    return data;
}

export async function getReceipt(receiptId: string): Promise<Receipt> {
    const clientId = await getClientId();
    const response = await fetch(`${API_BASE_URL}/receipts/${receiptId}?clientId=${encodeURIComponent(clientId)}`);

    if (!response.ok) {
        throw new Error(`Failed to fetch receipt: ${response.statusText}`);
    }

    return response.json();
}

export async function updateReceipt(receiptId: string, analysis: ReceiptAnalysis): Promise<Receipt> {
    const clientId = await getClientId();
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

export async function downloadReceiptPdf(receiptId: string): Promise<void> {
    const clientId = await getClientId();
    const response = await fetch(
        `${API_BASE_URL}/receipts/${receiptId}/pdf?clientId=${encodeURIComponent(clientId)}`
    );
    if (!response.ok) {
        throw new Error(`Failed to generate PDF: ${response.statusText}`);
    }

    const data = await response.json();
    window.open(data.pdfUrl, '_blank');
}

export async function deleteReceipt(receiptId: string): Promise<void> {
    const clientId = await getClientId();
    const response = await fetch(
        `${API_BASE_URL}/receipts/${receiptId}?clientId=${encodeURIComponent(clientId)}`,
        {
            method: 'DELETE',
        }
    );

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Delete failed' }));
        throw new Error(error.error || `Failed to delete receipt: ${response.statusText}`);
    }
}
