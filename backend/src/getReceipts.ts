import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { getReceiptsByClientId } from "./db";

export const handler = async (
    event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
    try {
        const clientId = event.queryStringParameters?.clientId;

        if (!clientId) {
            return {
                statusCode: 400,
                headers: {
                    "Access-Control-Allow-Origin": "*",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ error: "Missing clientId" }),
            };
        }

        const receipts = await getReceiptsByClientId(clientId);

        // Calculate total spent from all receipts
        const totalSpent = receipts.reduce((sum, receipt) => {
            const total = receipt.analysis?.total || 0;
            return sum + total;
        }, 0);

        return {
            statusCode: 200,
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                receipts,
                totalSpent,
            }),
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

