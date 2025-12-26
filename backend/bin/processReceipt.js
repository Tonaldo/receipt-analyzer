"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const db_1 = require("./db");
const s3_1 = require("./s3");
const ocr_1 = require("./ocr");
const config_1 = require("./config");
const handler = async (event) => {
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
        const receipt = await (0, db_1.createReceipt)(clientId, fileName);
        const { s3Key } = await (0, s3_1.uploadReceiptToS3)(receipt.id, buffer, fileName, contentType || "image/jpeg");
        await (0, db_1.updateReceiptStatus)(receipt.id, receipt.clientId, "processing");
        processReceiptAsync(receipt.id, receipt.clientId, s3Key);
        return {
            statusCode: 200,
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Content-Type": "application/json",
            },
            body: JSON.stringify(receipt),
        };
    }
    catch (error) {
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
exports.handler = handler;
async function processReceiptAsync(receiptId, clientId, s3Key) {
    try {
        const analysis = await (0, ocr_1.processReceiptImage)(config_1.RECEIPTS_BUCKET, s3Key);
        await (0, db_1.updateReceiptAnalysis)(receiptId, clientId, analysis);
    }
    catch (error) {
        console.error("Processing error:", error);
        await (0, db_1.updateReceiptStatus)(receiptId, clientId, "error", error instanceof Error ? error.message : "Unknown error");
    }
}
//# sourceMappingURL=processReceipt.js.map