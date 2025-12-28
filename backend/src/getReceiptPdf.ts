import { getReceipt } from "./db";
import { generateReceiptPdf } from "./generateReceiptPdf";
import { RECEIPTS_BUCKET } from "./config";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { checkPdfExistsInS3, uploadPdfToS3 } from "./s3";

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        const receiptId = event.pathParameters?.id;
        const clientId = event.queryStringParameters?.clientId;

        if (!receiptId || !clientId) {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                body: JSON.stringify({ error: 'Missing receiptId or clientId' }),
            };
        }

        const existingPdf = await checkPdfExistsInS3(receiptId);

        if (existingPdf.exists && existingPdf.publicUrl) {
            return {
                statusCode: 200,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                body: JSON.stringify({ pdfUrl: existingPdf.publicUrl }),
            };
        }

        const receipt = await getReceipt(receiptId, clientId);

        if (!receipt) {
            return {
                statusCode: 404,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                body: JSON.stringify({ error: 'Receipt not found' }),
            };
        }

        const pdfBuffer = await generateReceiptPdf(receipt, RECEIPTS_BUCKET);
        const { publicUrl } = await uploadPdfToS3(receiptId, pdfBuffer);

        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({ pdfUrl: publicUrl }),
        };
    } catch (error) {
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({
                error: error instanceof Error ? error.message : 'Failed to generate PDF'
            }),
        };
    }
};
