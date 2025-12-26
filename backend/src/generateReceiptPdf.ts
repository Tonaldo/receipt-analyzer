// backend/src/generateReceiptPdf.ts
import PDFDocument from 'pdfkit';
import { Receipt } from './db';

export async function generateReceiptPdf(
    receipt: Receipt | null,
    s3Bucket: string
): Promise<Buffer> {
    if (!receipt) {
        throw new Error('Receipt not found');
    }

    // Luo Promise ENSIN ja rekisteröi eventit
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        const chunks: Buffer[] = [];

        // Rekisteröi eventit ENNEN kuin lisäät sisältöä
        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => {
            const buffer = Buffer.concat(chunks);
            console.log('PDF buffer length:', buffer.length);
            resolve(buffer);
        });
        doc.on('error', (error) => {
            console.error('PDF generation error:', error);
            reject(error);
        });

        // Nyt voit lisätä sisältöä
        // Header
        doc.fontSize(20).text(receipt.analysis?.vendor || 'Receipt', { align: 'center' });
        doc.moveDown();

        // Receipt info
        doc.fontSize(12);
        doc.text(`Date: ${receipt.analysis?.date || receipt.createdAt}`);
        doc.text(`Receipt ID: ${receipt.id}`);
        doc.moveDown();

        // Line items table
        if (receipt.analysis?.items && receipt.analysis.items.length > 0) {
            doc.fontSize(14).text('Items:', { underline: true });
            doc.moveDown(0.5);

            receipt.analysis.items.forEach((item, index) => {
                doc.fontSize(10);
                doc.text(`${index + 1}. ${item.description || 'N/A'}`);
                if (item.quantity) doc.text(`   Qty: ${item.quantity}`);
                if (item.price) doc.text(`   Price: €${item.price.toFixed(2)}`);
                doc.moveDown(0.3);
            });
        }

        // Totals
        doc.moveDown();
        doc.fontSize(12);
        if (receipt.analysis?.vat) {
            doc.text(`VAT: €${receipt.analysis.vat.toFixed(2)}`);
        }
        if (receipt.analysis?.total) {
            doc.fontSize(16).text(`Total: €${receipt.analysis.total.toFixed(2)}`, { align: 'right' });
        }

        // Kutsu end() VASTA kun kaikki on valmista
        doc.end();
    });
}