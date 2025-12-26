import { S3Client, PutObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { RECEIPTS_BUCKET } from "./config";

const s3Client = new S3Client({});

export async function checkPdfExistsInS3(
    receiptId: string
): Promise<{ exists: boolean; publicUrl?: string }> {
    const pdfKey = `pdfs/${receiptId}.pdf`;

    try {
        await s3Client.send(new HeadObjectCommand({
            Bucket: RECEIPTS_BUCKET,
            Key: pdfKey,
        }));

        return {
            exists: true,
            publicUrl: `https://${RECEIPTS_BUCKET}.s3.amazonaws.com/${pdfKey}`,
        };
    } catch (error: any) {
        if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
            return { exists: false };
        }
        throw error;
    }
}

export async function uploadPdfToS3(
    receiptId: string,
    pdfBuffer: Buffer,
): Promise<{ s3Key: string; s3Url: string; publicUrl: string }> {

    const pdfKey = `pdfs/${receiptId}.pdf`;
    await s3Client.send(new PutObjectCommand({
        Bucket: RECEIPTS_BUCKET,
        Key: pdfKey,
        Body: pdfBuffer,
        ContentType: 'application/pdf',
        ACL: 'public-read',
    }));
    return {
        s3Key: pdfKey,
        s3Url: `s3://${RECEIPTS_BUCKET}/${pdfKey}`,
        publicUrl: `https://${RECEIPTS_BUCKET}.s3.amazonaws.com/${pdfKey}`,
    };
}

export async function uploadReceiptToS3(
    receiptId: string,
    buffer: Buffer,
    fileName: string,
    contentType: string
): Promise<{ s3Key: string; s3Url: string; publicUrl: string }> {
    const key = `receipts/${receiptId}/${fileName}`;

    await s3Client.send(
        new PutObjectCommand({
            Bucket: RECEIPTS_BUCKET,
            Key: key,
            Body: buffer,
            ContentType: contentType,
            ACL: 'public-read',
        })
    );
    // Julkinen HTTP URL
    const publicUrl = `https://${RECEIPTS_BUCKET}.s3.amazonaws.com/${key}`;
    return {
        s3Key: key,
        s3Url: `s3://${RECEIPTS_BUCKET}/${key}`,
        publicUrl: publicUrl,
    };
}

