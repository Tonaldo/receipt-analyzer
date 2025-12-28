import {
    DetectDocumentTextCommand,
    AnalyzeExpenseCommand,
    TextractClient,
} from "@aws-sdk/client-textract";
import { S3Client, HeadObjectCommand } from "@aws-sdk/client-s3";
import { ReceiptAnalysis } from "./db";

const AWS_REGION = process.env.AWS_REGION || "us-east-1";

const textractClient = new TextractClient({
    region: AWS_REGION,
});

const s3Client = new S3Client({
    region: AWS_REGION,
});

export async function processReceiptImage(
    s3Bucket: string,
    s3Key: string
): Promise<ReceiptAnalysis> {
    try {
        await s3Client.send(new HeadObjectCommand({
            Bucket: s3Bucket,
            Key: s3Key,
        }));
    } catch (error) {
        throw new Error(`S3 object not found or not accessible: ${s3Bucket}/${s3Key}`);
    }

    try {
        const expenseCommand = new AnalyzeExpenseCommand({
            Document: {
                S3Object: {
                    Bucket: s3Bucket,
                    Name: s3Key,
                },
            },
        });

        const expenseResultPromise = textractClient.send(expenseCommand);
        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Textract timeout")), 120000)
        );

        const expenseResult = await Promise.race([
            expenseResultPromise,
            timeoutPromise
        ]) as any;

        const textCommand = new DetectDocumentTextCommand({
            Document: {
                S3Object: {
                    Bucket: s3Bucket,
                    Name: s3Key,
                },
            },
        });

        const textResultPromise = textractClient.send(textCommand);
        const textTimeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Textract timeout")), 120000)
        );

        const textResult = await Promise.race([
            textResultPromise,
            textTimeoutPromise
        ]) as any;

        return parseTextractResults(expenseResult, textResult);
    } catch (error) {
        throw new Error(
            `Failed to process receipt: ${error instanceof Error ? error.message : "Unknown error"}`
        );
    }
}

function parseTextractResults(expenseResult: any, textResult: any): ReceiptAnalysis {
    const analysis: ReceiptAnalysis = {
        rawText: extractText(textResult),
        confidence: 0.8,
    };

    if (expenseResult.ExpenseDocuments && expenseResult.ExpenseDocuments.length > 0) {
        const expense = expenseResult.ExpenseDocuments[0];

        expense.SummaryFields?.forEach((field: any) => {
            const type = field.Type?.Text?.toLowerCase();
            const value = field.ValueDetection?.Text;

            if (!value) return;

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
            expense.LineItemGroups.forEach((group: any) => {
                group.LineItems?.forEach((item: any) => {
                    const description =
                        item.LineItemExpenseFields?.find(
                            (f: any) => f.Type?.Text === "ITEM"
                        )?.ValueDetection?.Text || "Unknown item";

                    const price = item.LineItemExpenseFields?.find(
                        (f: any) => f.Type?.Text === "PRICE"
                    )?.ValueDetection?.Text;

                    analysis.items?.push({
                        description,
                        price: price ? parseAmount(price) : 0,
                    });
                });
            });
        }
    }

    if (!analysis.vendor && analysis.rawText) {
        analysis.vendor = extractVendorFromText(analysis.rawText);
    }

    if (!analysis.vat && analysis.rawText) {
        analysis.vat = extractVatFromText(analysis.rawText);
    }

    if (!analysis.date && analysis.rawText) {
        analysis.date = extractDateFromText(analysis.rawText);
    }

    if (!analysis.total && analysis.rawText) {
        analysis.total = extractTotalFromText(analysis.rawText);
    }

    return analysis;
}

function extractText(textResult: any): string {
    return (
        textResult.Blocks?.filter((block: any) => block.BlockType === "LINE")
            .map((block: any) => block.Text)
            .join("\n") || ""
    );
}

function parseDate(dateStr: string): string {
    try {
        const date = new Date(dateStr);
        if (!isNaN(date.getTime())) {
            return date.toISOString().split("T")[0];
        }
    } catch { }
    return dateStr;
}

function parseAmount(amountStr: string): number | undefined {
    const cleaned = amountStr.replace(/[^\d.,]/g, "").replace(",", ".");
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? undefined : parsed;
}

function extractVendorFromText(text: string): string {
    const vendors = ["Prisma", "K-Citymarket", "Lidl", "S-Market", "R-Kioski", "Alko", "Kekäle", "Kärkkäinen"];
    const upperText = text.toUpperCase();
    return vendors.find((v) => upperText.includes(v.toUpperCase())) || "Unknown";
}

function extractVatFromText(text: string): number | undefined {
    const vatMatch = text.match(/([0-9]{1,2}(?:[.,][0-9]+)?)\s*%/);
    if (vatMatch) {
        return parseFloat(vatMatch[1]);
    }
    return 0;
}

function extractDateFromText(text: string): string {
    const dateMatch = text.match(/\d{1,2}[.\/-]\d{1,2}[.\/-]\d{2,4}/);

    if (!dateMatch) {
        return new Date().toISOString().split("T")[0];
    }

    const dateStr = dateMatch[0];
    const dateIndex = dateMatch.index ?? -1;
    const maxDistance = 30;
    let timeMatch: RegExpMatchArray | null = null;
    let timeIndex = -1;

    const timeMatchColon = text.match(/(\d{1,2}:\d{2})/);
    if (timeMatchColon && timeMatchColon.index !== undefined) {
        const distance = Math.abs(timeMatchColon.index - dateIndex);
        if (distance <= maxDistance) {
            timeMatch = timeMatchColon;
            timeIndex = timeMatchColon.index;
        }
    }

    if (!timeMatch) {
        const timeDotRegex = /(\d{1,2})\.(\d{2})/g;
        let dotMatch;
        while ((dotMatch = timeDotRegex.exec(text)) !== null) {
            const hours = parseInt(dotMatch[1], 10);
            const minutes = parseInt(dotMatch[2], 10);
            const distance = Math.abs(dotMatch.index - dateIndex);

            if (distance <= maxDistance && hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
                timeMatch = dotMatch;
                timeIndex = dotMatch.index;
                break;
            }
        }
    }

    if (!timeMatch) {
        return dateStr;
    }

    let timeStr: string;
    if (timeMatch[1].includes(':')) {
        timeStr = timeMatch[1];
    } else {
        timeStr = timeMatch[1] + ':' + timeMatch[2];
    }

    if (timeIndex < dateIndex) {
        return `${timeStr} ${dateStr}`;
    } else {
        return `${dateStr} ${timeStr}`;
    }
}

function extractTotalFromText(text: string): number | undefined {
    const totalMatch = text.match(/yhteens[äa]?[:\s]+([\d,.\s]+)/i);
    if (totalMatch) {
        return parseAmount(totalMatch[1]);
    }
    return undefined;
}
