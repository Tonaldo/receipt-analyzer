import type { Component } from 'solid-js';

export interface Receipt {
    id: string;
    merchant: string;
    merchantIcon?: string;
    date: string;
    category: string;
    amount: number;
    status: 'verified' | 'processing' | 'rejected';
}

export interface CategoryData {
    name: string;
    percentage: number;
    color: string;
}

export interface SpendingData {
    date: string;
    amount: number;
}

export const mockReceipts: Receipt[] = [
    {
        id: '1',
        merchant: 'Amazon AWS',
        merchantIcon: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDp85v89Ws-Z-RGgeI497uV2QA430eqppNaQn3Bz8MNrT3ZD0nSHwy8um_YOtrONVALto3K_65Y8Esj8N4gwynfzjlC85qBYRjeY4q0D1zbfPhw34p45sBt-UV2PFpO0giTqdItR9UbqbXEzoM_SXw5C695xRsS0Y9Pvjw8MhSeVlMVz7kXyr2KQEbYfeFEJQu6_CdKsoeD8e0V3wRDqjTSU0b_JNkbgMvYSy2MRPUYjtotArgOMJK9wvJTERc4vyD7wpNgfqdVj_1q',
        date: 'May 24, 2023',
        category: 'Software',
        amount: 124.50,
        status: 'verified',
    },
    {
        id: '2',
        merchant: 'Uber Trip',
        date: 'May 23, 2023',
        category: 'Travel',
        amount: 24.15,
        status: 'verified',
    },
    {
        id: '3',
        merchant: 'Starbucks',
        merchantIcon: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBLj_PYhmtS8QLBuFVyD1LfftGhWuK4zIc4M1htcHZGdECwezwo6f-q6rkne4Ms3pUkPzh5buv_dMUZqDjDBchNaYGOA1VTIPoNYgjFg4C3AR61T4tsuGe86irunSmYBNBdtCJF8WGiYd4PKwbVXzJKHPZDX2eLeGUc6Ajc-NOtSmgRzye-5A7w5W9N124BLwRdgFBRPWLzq9o920TU15IKef8t4cm0zV7pDvpInXnUaZCnyN2NDKkCSS7fjDxy0Xwtirk_enwrG3EN',
        date: 'May 22, 2023',
        category: 'Dining',
        amount: 14.20,
        status: 'processing',
    },
    {
        id: '4',
        merchant: 'Local Office Supplies',
        date: 'May 20, 2023',
        category: 'Office',
        amount: 230.00,
        status: 'rejected',
    },
];

export const mockCategories: CategoryData[] = [
    { name: 'Software', percentage: 40, color: '#137fec' },
    { name: 'Travel', percentage: 25, color: '#60a5fa' },
    { name: 'Dining', percentage: 20, color: '#93c5fd' },
    { name: 'Other', percentage: 15, color: '#e2e8f0' },
];

export const mockSpendingData: SpendingData[] = [
    { date: 'May 1', amount: 120 },
    { date: 'May 7', amount: 190 },
    { date: 'May 14', amount: 90 },
    { date: 'May 21', amount: 280 },
    { date: 'May 28', amount: 200 },
];

export const mockStats = {
    totalSpend: { value: '$3,450.00', change: '+12.5%', subtitle: 'vs. $3,066.00 last month' },
    receiptsProcessed: { value: '42', change: '+5%', subtitle: 'Average of 1.4 per day' },
    pendingReview: { value: '3', subtitle: 'Oldest pending: 2 days ago' },
};

