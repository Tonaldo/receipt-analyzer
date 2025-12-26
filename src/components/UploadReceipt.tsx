import type { Component } from 'solid-js';
import { createSignal } from 'solid-js';
import Sidebar from './Sidebar';
import UploadQueueItem, { type UploadQueueItemData } from './UploadQueueItem';
import { uploadReceipt, getReceipt } from '../lib/api';
import { useReceiptsStore } from '../lib/receiptsStore';

interface UploadReceiptProps {
    onNavigate?: (view: string) => void;
}

const UploadReceipt: Component<UploadReceiptProps> = (props) => {
    const [queueItems, setQueueItems] = createSignal<UploadQueueItemData[]>([]);
    const [isDragging, setIsDragging] = createSignal(false);
    const { addReceipt, updateReceipt } = useReceiptsStore();
    let fileInputRef: HTMLInputElement | undefined;

    const formatFileSize = (bytes: number): string => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const handleFileSelect = () => {
        fileInputRef?.click();
    };

    const processFile = async (file: File) => {
        const maxSize = 10 * 1024 * 1024;
        if (file.size > maxSize) {
            alert('File too large. Maximum size is 10MB');
            return;
        }

        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
        if (!allowedTypes.includes(file.type)) {
            alert('Invalid file type. Only JPEG, PNG, and PDF are allowed');
            return;
        }

        const queueId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const queueItem: UploadQueueItemData = {
            id: queueId,
            fileName: file.name,
            fileSize: formatFileSize(file.size),
            status: 'uploading',
            progress: 0,
        };

        setQueueItems(items => [...items, queueItem]);

        try {
            setQueueItems(items =>
                items.map(item =>
                    item.id === queueId ? { ...item, status: 'uploading' as const, progress: 30 } : item
                )
            );

            const receipt = await uploadReceipt(file);

            addReceipt(receipt);

            setQueueItems(items =>
                items.map(item =>
                    item.id === queueId
                        ? { ...item, status: 'analyzing' as const, progress: 60 }
                        : item
                )
            );

            const checkStatus = async () => {
                try {
                    const updatedReceipt = await getReceipt(receipt.id);

                    updateReceipt(updatedReceipt);

                    if (updatedReceipt.status === 'done') {
                        setQueueItems(items =>
                            items.map(item =>
                                item.id === queueId
                                    ? { ...item, status: 'completed' as const, progress: 100 }
                                    : item
                            )
                        );
                    } else if (updatedReceipt.status === 'error') {
                        setQueueItems(items =>
                            items.map(item =>
                                item.id === queueId
                                    ? { ...item, status: 'error' as const }
                                    : item
                            )
                        );
                    } else {
                        setTimeout(checkStatus, 2000);
                    }
                } catch (error) {
                    console.error('Status check failed:', error);
                    setTimeout(checkStatus, 2000);
                }
            };

            setTimeout(checkStatus, 2000);
        } catch (error) {
            console.error('Upload failed:', error);
            setQueueItems(items =>
                items.map(item =>
                    item.id === queueId ? { ...item, status: 'error' as const } : item
                )
            );
            alert(error instanceof Error ? error.message : 'Upload failed');
        }
    };

    const handleFileChange = (e: Event) => {
        const target = e.target as HTMLInputElement;
        const file = target.files?.[0];
        if (file) {
            processFile(file);
        }
        if (target) {
            target.value = '';
        }
    };

    const handleDragOver = (e: DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer?.files[0];
        if (file) {
            processFile(file);
        }
    };

    const handleCancel = (id: string) => {
        setQueueItems(items => items.filter(item => item.id !== id));
    };

    const handleView = (id: string) => {
        props.onNavigate?.('receipts');
    };

    return (
        <div class="bg-background-light text-text-main font-display overflow-hidden h-screen flex">
            <Sidebar currentView="upload" onNavigate={props.onNavigate} />

            <main class="flex-1 flex flex-col h-full relative overflow-hidden">
                <div class="flex-1 overflow-y-auto flex justify-center py-10 px-4 md:px-10 lg:px-40">
                    <div class="flex flex-col max-w-[960px] flex-1 w-full gap-8">
                        <div class="flex flex-col gap-2">
                            <h1 class="text-4xl font-black leading-tight tracking-[-0.033em] text-[#111418]">Upload Receipt</h1>
                            <p class="text-[#617589] text-base font-normal leading-normal">
                                Import your expenses for instant analysis and data extraction.
                            </p>
                        </div>

                        <div class="flex flex-col rounded-xl bg-white shadow-sm border border-gray-100 p-8">
                            <div
                                class={`group flex flex-col items-center gap-6 rounded-lg border-2 border-dashed transition-colors px-6 py-14 bg-background-light/50 cursor-pointer ${isDragging()
                                    ? 'border-primary bg-primary/10'
                                    : 'border-[#dbe0e6] hover:border-primary hover:bg-primary/5'
                                    }`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                            >
                                <div class="size-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
                                    <span class="material-symbols-outlined text-4xl">cloud_upload</span>
                                </div>
                                <div class="flex max-w-[480px] flex-col items-center gap-2">
                                    <p class="text-lg font-bold leading-tight tracking-[-0.015em] text-center text-[#111418]">
                                        Drag & drop your receipt here
                                    </p>
                                    <p class="text-sm font-normal leading-normal text-center text-[#617589]">
                                        or browse to choose a file
                                    </p>
                                    <p class="text-xs font-medium leading-normal text-center text-[#617589] mt-1">
                                        Supports: JPG, PNG, PDF (Max 10MB)
                                    </p>
                                </div>
                                <button
                                    class="flex min-w-[120px] items-center justify-center overflow-hidden rounded-lg h-10 px-6 bg-primary hover:bg-blue-600 text-white text-sm font-bold leading-normal tracking-[0.015em] transition-colors shadow-sm"
                                    onClick={handleFileSelect}
                                >
                                    <span class="truncate">Select File</span>
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/jpg,application/pdf"
                                    class="hidden"
                                    onChange={handleFileChange}
                                />
                            </div>
                            <div class="flex items-center justify-center gap-2 mt-4 text-[#617589] text-xs">
                                <span class="material-symbols-outlined text-[16px]">lock</span>
                                <span>Your data is encrypted and secure</span>
                            </div>
                        </div>

                        {queueItems().length > 0 && (
                            <div class="flex flex-col gap-4">
                                <h3 class="text-lg font-bold leading-tight tracking-[-0.015em] px-1 text-[#111418]">Upload Queue</h3>
                                <div class="flex flex-col gap-3">
                                    {queueItems().map(item => (
                                        <UploadQueueItem
                                            item={item}
                                            onCancel={handleCancel}
                                            onView={handleView}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default UploadReceipt;

