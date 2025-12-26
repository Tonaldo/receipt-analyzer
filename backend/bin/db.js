"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createReceipt = createReceipt;
exports.getReceipt = getReceipt;
exports.getReceiptsByClientId = getReceiptsByClientId;
exports.updateReceiptAnalysis = updateReceiptAnalysis;
exports.updateReceiptStatus = updateReceiptStatus;
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const config_1 = require("./config");
const dynamoClient = lib_dynamodb_1.DynamoDBDocumentClient.from(new client_dynamodb_1.DynamoDBClient({}));
async function createReceipt(clientId, fileName, fileUrl) {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();
    const receipt = {
        id,
        clientId,
        fileName,
        fileUrl,
        status: "uploaded",
        createdAt: now,
        updatedAt: now,
    };
    await dynamoClient.send(new lib_dynamodb_1.PutCommand({
        TableName: config_1.RECEIPTS_TABLE,
        Item: {
            PK: `CLIENT#${clientId}`,
            SK: `RECEIPT#${id}`,
            ...receipt,
        },
    }));
    return receipt;
}
async function getReceipt(id, clientId) {
    const result = await dynamoClient.send(new lib_dynamodb_1.GetCommand({
        TableName: config_1.RECEIPTS_TABLE,
        Key: {
            PK: `CLIENT#${clientId}`,
            SK: `RECEIPT#${id}`,
        },
    }));
    if (!result.Item)
        return null;
    const { PK, SK, ...receipt } = result.Item;
    return receipt;
}
async function getReceiptsByClientId(clientId) {
    const result = await dynamoClient.send(new lib_dynamodb_1.QueryCommand({
        TableName: config_1.RECEIPTS_TABLE,
        KeyConditionExpression: "PK = :pk",
        ExpressionAttributeValues: {
            ":pk": `CLIENT#${clientId}`,
        },
        ScanIndexForward: false,
    }));
    return (result.Items || []).map((item) => {
        const { PK, SK, ...receipt } = item;
        return receipt;
    });
}
async function updateReceiptAnalysis(id, clientId, analysis) {
    const result = await dynamoClient.send(new lib_dynamodb_1.UpdateCommand({
        TableName: config_1.RECEIPTS_TABLE,
        Key: {
            PK: `CLIENT#${clientId}`,
            SK: `RECEIPT#${id}`,
        },
        UpdateExpression: "SET #analysis = :analysis, #status = :status, #updatedAt = :updatedAt",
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
    }));
    if (!result.Attributes)
        return null;
    const { PK, SK, ...receipt } = result.Attributes;
    return receipt;
}
async function updateReceiptStatus(id, clientId, status, error) {
    const updateExpressions = [
        "#status = :status",
        "#updatedAt = :updatedAt",
    ];
    const expressionAttributeNames = {
        "#status": "status",
        "#updatedAt": "updatedAt",
    };
    const expressionAttributeValues = {
        ":status": status,
        ":updatedAt": new Date().toISOString(),
    };
    if (error) {
        updateExpressions.push("#error = :error");
        expressionAttributeNames["#error"] = "error";
        expressionAttributeValues[":error"] = error;
    }
    await dynamoClient.send(new lib_dynamodb_1.UpdateCommand({
        TableName: config_1.RECEIPTS_TABLE,
        Key: {
            PK: `CLIENT#${clientId}`,
            SK: `RECEIPT#${id}`,
        },
        UpdateExpression: `SET ${updateExpressions.join(", ")}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
    }));
}
//# sourceMappingURL=db.js.map