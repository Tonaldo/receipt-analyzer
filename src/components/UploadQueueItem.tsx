import type { Component } from 'solid-js';

export interface UploadQueueItemData {
    id: string;
    fileName: string;
    fileSize: string;
    status: 'uploading' | 'analyzing' | 'completed' | 'error';
    progress?: number;
}

interface UploadQueueItemProps {
    item: UploadQueueItemData;
    onCancel?: (id: string) => void;
    onView?: (id: string) => void;
}

const UploadQueueItem: Component<UploadQueueItemProps> = (props) => {
    const getStatusConfig = () => {
        switch (props.item.status) {
            case 'uploading':
                return {
                    icon: 'image',
                    iconBg: 'text-primary bg-primary/10',
                    statusText: 'Uploading...',
                };
            case 'analyzing':
                return {
                    icon: 'description',
                    iconBg: 'text-purple-600 bg-purple-50',
                    statusText: 'Analyzing data...',
                };
            case 'completed':
                return {
                    icon: 'check_circle',
                    iconBg: 'text-green-600 bg-green-50',
                    statusText: 'Completed',
                };
            case 'error':
                return {
                    icon: 'error',
                    iconBg: 'text-red-600 bg-red-50',
                    statusText: 'Error',
                };
        }
    };

    const config = getStatusConfig();

    return (
        <div class={`flex flex-col sm:flex-row sm:items-center gap-4 bg-white px-4 py-4 rounded-xl border border-gray-100 shadow-sm ${props.item.status === 'completed' ? 'opacity-60 hover:opacity-100 transition-opacity' : ''
            }`}>
            <div class="flex items-center gap-4 flex-1">
                <div class={`${config.iconBg} flex items-center justify-center rounded-lg shrink-0 size-12`}>
                    <span class="material-symbols-outlined">{config.icon}</span>
                </div>
                <div class="flex flex-col justify-center">
                    <p class="text-base font-medium leading-normal line-clamp-1 text-[#111418]">{props.item.fileName}</p>
                    <p class="text-[#617589] text-sm font-normal leading-normal">
                        {props.item.fileSize} • {config.statusText}
                    </p>
                </div>
            </div>
            <div class="shrink-0 w-full sm:w-auto mt-2 sm:mt-0">
                {props.item.status === 'uploading' && (
                    <div class="flex items-center gap-3 w-full sm:w-auto">
                        <div class="w-full sm:w-[140px] overflow-hidden rounded-full bg-[#dbe0e6] h-2">
                            <div
                                class="h-full rounded-full bg-primary"
                                style={`width: ${props.item.progress || 0}%;`}
                            />
                        </div>
                        <div class="flex items-center gap-3">
                            <p class="text-sm font-medium leading-normal text-[#111418] w-8 text-right">
                                {props.item.progress || 0}%
                            </p>
                            <button
                                aria-label="Cancel upload"
                                class="text-[#617589] hover:text-red-500 transition-colors"
                                onClick={() => props.onCancel?.(props.item.id)}
                            >
                                <span class="material-symbols-outlined text-[20px]">close</span>
                            </button>
                        </div>
                    </div>
                )}
                {props.item.status === 'analyzing' && (
                    <div class="flex items-center gap-3">
                        <div class="flex items-center gap-2 text-purple-600 text-sm font-medium px-3 py-1 bg-purple-50 rounded-full">
                            <span class="material-symbols-outlined text-[16px] animate-spin">sync</span>
                            Processing
                        </div>
                        <button
                            aria-label="Cancel"
                            class="text-[#617589] hover:text-red-500 transition-colors"
                            onClick={() => props.onCancel?.(props.item.id)}
                        >
                            <span class="material-symbols-outlined text-[20px]">close</span>
                        </button>
                    </div>
                )}
                {props.item.status === 'error' && (
                    <div class="flex items-center gap-3">
                        <div class="flex items-center gap-2 text-red-600 text-sm font-medium px-3 py-1 bg-red-50 rounded-full">
                            <span class="material-symbols-outlined text-[16px]">error</span>
                            Error
                        </div>
                        <button
                            aria-label="Remove"
                            class="text-[#617589] hover:text-red-500 transition-colors"
                            onClick={() => props.onCancel?.(props.item.id)}
                        >
                            <span class="material-symbols-outlined text-[20px]">close</span>
                        </button>
                    </div>
                )}
                {props.item.status === 'completed' && (
                    <button
                        class="w-full sm:w-auto text-primary hover:text-blue-700 text-sm font-bold leading-normal px-4 py-2 rounded-lg hover:bg-primary/5 transition-colors"
                        onClick={() => props.onView?.(props.item.id)}
                    >
                        View Analysis
                    </button>
                )}
            </div>
        </div>
    );
};

export default UploadQueueItem;

