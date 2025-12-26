import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
    DynamoDBDocumentClient,
    PutCommand,
    GetCommand,
    UpdateCommand,
    QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import { RECEIPTS_TABLE } from "./config";

const dynamoClient = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export interface Receipt {
    id: string;
    clientId: string;
    fileName: string;
    fileUrl?: string;
    status: "uploaded" | "processing" | "done" | "error";
    createdAt: string;
    updatedAt: string;
    analysis?: ReceiptAnalysis;
    error?: string;
}

export interface ReceiptAnalysis {
    vendor?: string;
    date?: string;
    total?: number;
    vat?: number;
    items?: ReceiptItem[];
    rawText?: string;
    confidence?: number;
}

export interface ReceiptItem {
    description: string;
    quantity?: number;
    price?: number;
}

export async function createReceipt(
    clientId: string,
    fileName: string,
    fileUrl?: string
): Promise<Receipt> {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();

    const receipt: Receipt = {
        id,
        clientId,
        fileName,
        fileUrl,
        status: "uploaded",
        createdAt: now,
        updatedAt: now,
    };

    await dynamoClient.send(
        new PutCommand({
            TableName: RECEIPTS_TABLE,
            Item: {
                PK: `CLIENT#${clientId}`,
                SK: `RECEIPT#${id}`,
                ...receipt,
            },
        })
    );

    return receipt;
}

export async function getReceipt(
    id: string,
    clientId: string
): Promise<Receipt | null> {
    const result = await dynamoClient.send(
        new GetCommand({
            TableName: RECEIPTS_TABLE,
            Key: {
                PK: `CLIENT#${clientId}`,
                SK: `RECEIPT#${id}`,
            },
        })
    );

    if (!result.Item) return null;

    const { PK, SK, ...receipt } = result.Item;
    return receipt as Receipt;
}

export async function getReceiptsByClientId(
    clientId: string
): Promise<Receipt[]> {
    console.log("Getting receipts by client ID:", clientId);
    const result = await dynamoClient.send(
        new QueryCommand({
            TableName: RECEIPTS_TABLE,
            KeyConditionExpression: "PK = :PK",
            ExpressionAttributeValues: {
                ":PK": `CLIENT#${clientId}`,
            },
            ConsistentRead: true,
        })
    );

    console.log("Receipts:", JSON.stringify(result.Items, null, 2));

    return (result.Items || []).map((item: any) => {
        const { PK, SK, ...receipt } = item;
        return receipt as Receipt;
    });
}

export async function updateReceiptAnalysis(
    id: string,
    clientId: string,
    analysis: ReceiptAnalysis
): Promise<Receipt | null> {
    console.log("Updating receipt analysis:", id, clientId, analysis);
    const result = await dynamoClient.send(
        new UpdateCommand({
            TableName: RECEIPTS_TABLE,
            Key: {
                PK: `CLIENT#${clientId}`,
                SK: `RECEIPT#${id}`,
            },
            UpdateExpression:
                "SET #analysis = :analysis, #status = :status, #updatedAt = :updatedAt",
            ExpressionAttributeNames: {
                "#analysis": "analysis",
                "#status": "status",
                "#updatedAt": "updatedAt",
            },
            ExpressionAttributeValues: {
                ":analysis": analysis,
                ":status": "done",
                ":updatedAt": new Date().toISOString(),
            },
            ReturnValues: "ALL_NEW",
        })
    );

    if (!result.Attributes) return null;

    const { PK, SK, ...receipt } = result.Attributes;
    return receipt as Receipt;
}

export async function updateReceiptStatus(
    id: string,
    clientId: string,
    status: Receipt["status"],
    fileUrl: string,
    error?: string
): Promise<void> {
    const updateExpressions: string[] = [
        "#status = :status",
        "#updatedAt = :updatedAt",
        "#fileUrl = :fileUrl",
    ];
    const expressionAttributeNames: Record<string, string> = {
        "#status": "status",
        "#fileUrl": "fileUrl",
        "#updatedAt": "updatedAt",
    };
    const expressionAttributeValues: Record<string, any> = {
        ":status": status,
        ":fileUrl": fileUrl,
        ":updatedAt": new Date().toISOString(),
    };

    if (error) {
        updateExpressions.push("#error = :error");
        expressionAttributeNames["#error"] = "error";
        expressionAttributeValues[":error"] = error;
    }

    await dynamoClient.send(
        new UpdateCommand({
            TableName: RECEIPTS_TABLE,
            Key: {
                PK: `CLIENT#${clientId}`,
                SK: `RECEIPT#${id}`,
            },
            UpdateExpression: `SET ${updateExpressions.join(", ")}`,
            ExpressionAttributeNames: expressionAttributeNames,
            ExpressionAttributeValues: expressionAttributeValues,
        })
    );
}

