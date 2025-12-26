"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const db_1 = require("./db");
const handler = async (event) => {
    try {
        const receiptId = event.pathParameters?.id;
        const clientId = event.queryStringParameters?.clientId;
        const body = JSON.parse(event.body || "{}");
        if (!receiptId || !clientId) {
            return {
                statusCode: 400,
                headers: {
                    "Access-Control-Allow-Origin": "*",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ error: "Missing receiptId or clientId" }),
            };
        }
        const receipt = await (0, db_1.getReceipt)(receiptId, clientId);
        if (!receipt) {
            return {
                statusCode: 404,
                headers: {
                    "Access-Control-Allow-Origin": "*",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ error: "Receipt not found" }),
            };
        }
        if (body.analysis) {
            const updated = await (0, db_1.updateReceiptAnalysis)(receiptId, clientId, body.analysis);
            return {
                statusCode: 200,
                headers: {
                    "Access-Control-Allow-Origin": "*",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(updated),
            };
        }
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
//# sourceMappingURL=updateReceipt.js.map