import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import {
    createReceipt,
    updateReceiptStatus,
    updateReceiptAnalysis,
} from "./db";
import { uploadReceiptToS3 } from "./s3";
import { processReceiptImage } from "./ocr";
import { RECEIPTS_BUCKET } from "./config";

export const handler = async (
    event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
    try {
        const body = JSON.parse(event.body || "{}");
        const { clientId, fileName, fileBuffer, contentType } = body;

        if (!clientId || !fileName || !fileBuffer) {
            return {
                statusCode: 400,
                headers: {
                    "Access-Control-Allow-Origin": "*",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ error: "Missing required fields" }),
            };
        }

        const buffer = Buffer.from(fileBuffer, "base64");
        const receipt = await createReceipt(clientId, fileName);

        const { s3Key, publicUrl } = await uploadReceiptToS3(
            receipt.id,
            buffer,
            fileName,
            contentType || "image/jpeg"
        );

        await updateReceiptStatus(receipt.id, receipt.clientId, "processing", publicUrl);

        await processReceiptAsync(receipt.id, receipt.clientId, s3Key);

        return {
            statusCode: 200,
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Content-Type": "application/json",
            },
            body: JSON.stringify(receipt),
        };
    } catch (error) {
        console.error("Error:", error);
        return {
            statusCode: 500,
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                error: error instanceof Error ? error.message : "Unknown error",
            }),
        };
    }
};

async function processReceiptAsync(
    receiptId: string,
    clientId: string,
    s3Key: string
) {
    try {
        const analysis = await processReceiptImage(RECEIPTS_BUCKET, s3Key);
        await updateReceiptAnalysis(receiptId, clientId, analysis);
    } catch (error) {
        console.error("Processing error:", error);
        await updateReceiptStatus(
            receiptId,
            clientId,
            "error",
            "",
            error instanceof Error ? error.message : "Unknown error"
        );
    }
}

