import PDFDocument from 'pdfkit';
import { Receipt } from './db';

export async function generateReceiptPdf(
    receipt: Receipt | null,
    s3Bucket: string
): Promise<Buffer> {
    if (!receipt) {
        throw new Error('Receipt not found');
    }

    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        const chunks: Buffer[] = [];

        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => {
            resolve(Buffer.concat(chunks));
        });
        doc.on('error', reject);

        doc.fontSize(20).text(receipt.analysis?.vendor || 'Receipt', { align: 'center' });
        doc.moveDown();

        doc.fontSize(12);
        doc.text(`Date: ${receipt.analysis?.date || receipt.createdAt}`);
        doc.text(`Receipt ID: ${receipt.id}`);
        doc.moveDown();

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

        doc.moveDown();
        doc.fontSize(12);
        if (receipt.analysis?.vat) {
            doc.text(`VAT: €${receipt.analysis.vat.toFixed(2)}`);
        }
        if (receipt.analysis?.total) {
            doc.fontSize(16).text(`Total: €${receipt.analysis.total.toFixed(2)}`, { align: 'right' });
        }

        doc.end();
    });
}
