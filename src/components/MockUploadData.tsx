import type { UploadQueueItemData } from './UploadQueueItem';

export const mockUploadQueueItems: UploadQueueItemData[] = [
    {
        id: '1',
        fileName: 'grocery_receipt_04.jpg',
        fileSize: '2.4 MB',
        status: 'uploading',
        progress: 45,
    },
    {
        id: '2',
        fileName: 'invoice_march_2023.pdf',
        fileSize: '1.1 MB',
        status: 'analyzing',
    },
    {
        id: '3',
        fileName: 'uber_ride_sfo.png',
        fileSize: '0.8 MB',
        status: 'completed',
    },
];

