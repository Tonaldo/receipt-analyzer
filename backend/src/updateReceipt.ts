import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { getReceipt, updateReceiptAnalysis } from "./db";
import { ReceiptAnalysis } from "./db";

export const handler = async (
    event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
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

        const receipt = await getReceipt(receiptId, clientId);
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
            const updated = await updateReceiptAnalysis(
                receiptId,
                clientId,
                body.analysis as ReceiptAnalysis
            );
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

