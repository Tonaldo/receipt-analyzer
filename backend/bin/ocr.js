"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processReceiptImage = processReceiptImage;
const client_textract_1 = require("@aws-sdk/client-textract");
const textractClient = new client_textract_1.TextractClient({});
async function processReceiptImage(s3Bucket, s3Key) {
    try {
        const expenseResult = await textractClient.send(new client_textract_1.AnalyzeExpenseCommand({
            Document: {
                S3Object: {
                    Bucket: s3Bucket,
                    Name: s3Key,
                },
            },
        }));
        const textResult = await textractClient.send(new client_textract_1.DetectDocumentTextCommand({
            Document: {
                S3Object: {
                    Bucket: s3Bucket,
                    Name: s3Key,
                },
            },
        }));
        return parseTextractResults(expenseResult, textResult);
    }
    catch (error) {
        console.error("Textract error:", error);
        throw new Error(`Failed to process receipt: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
}
function parseTextractResults(expenseResult, textResult) {
    const analysis = {
        rawText: extractText(textResult),
        confidence: 0.8,
    };
    if (expenseResult.ExpenseDocuments && expenseResult.ExpenseDocuments.length > 0) {
        const expense = expenseResult.ExpenseDocuments[0];
        expense.SummaryFields?.forEach((field) => {
            const type = field.Type?.Text?.toLowerCase();
            const value = field.ValueDetection?.Text;
            if (!value)
                return;
            switch (type) {
                case "vendor_name":
                case "merchant_name":
                    analysis.vendor = value;
                    break;
                case "receipt_date":
                case "invoice_date":
                    analysis.date = parseDate(value);
                    break;
                case "total":
                case "invoice_receipt_total":
                    analysis.total = parseAmount(value);
                    break;
                case "tax":
                case "vat":
                    analysis.vat = parseAmount(value);
                    break;
            }
        });
        if (expense.LineItemGroups) {
            analysis.items = [];
            expense.LineItemGroups.forEach((group) => {
                group.LineItems?.forEach((item) => {
                    const description = item.LineItemExpenseFields?.find((f) => f.Type?.Text === "ITEM")?.ValueDetection?.Text || "Unknown item";
                    const price = item.LineItemExpenseFields?.find((f) => f.Type?.Text === "PRICE")?.ValueDetection?.Text;
                    analysis.items?.push({
                        description,
                        price: price ? parseAmount(price) : undefined,
                    });
                });
            });
        }
    }
    if (!analysis.vendor && analysis.rawText) {
        analysis.vendor = extractVendorFromText(analysis.rawText);
    }
    if (!analysis.date && analysis.rawText) {
        analysis.date = extractDateFromText(analysis.rawText);
    }
    if (!analysis.total && analysis.rawText) {
        analysis.total = extractTotalFromText(analysis.rawText);
    }
    return analysis;
}
function extractText(textResult) {
    return (textResult.Blocks?.filter((block) => block.BlockType === "LINE")
        .map((block) => block.Text)
        .join("\n") || "");
}
function parseDate(dateStr) {
    try {
        const date = new Date(dateStr);
        if (!isNaN(date.getTime())) {
            return date.toISOString().split("T")[0];
        }
    }
    catch { }
    return dateStr;
}
function parseAmount(amountStr) {
    const cleaned = amountStr.replace(/[^\d.,]/g, "").replace(",", ".");
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? undefined : parsed;
}
function extractVendorFromText(text) {
    const vendors = ["Prisma", "K-Citymarket", "Lidl", "S-Market", "R-Kioski", "Alko", "Kekäle", "Kärkkäinen"];
    const upperText = text.toUpperCase();
    return vendors.find((v) => upperText.includes(v.toUpperCase())) || "Unknown";
}
function extractDateFromText(text) {
    const dateMatch = text.match(/\d{1,2}[.\/-]\d{1,2}[.\/-]\d{2,4}/);
    if (dateMatch) {
        return dateMatch[0];
    }
    return new Date().toISOString().split("T")[0];
}
function extractTotalFromText(text) {
    const totalMatch = text.match(/yhteens[äa]?[:\s]+([\d,.\s]+)/i);
    if (totalMatch) {
        return parseAmount(totalMatch[1]);
    }
    return undefined;
}
//# sourceMappingURL=ocr.js.map