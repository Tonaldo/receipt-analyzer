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
    console.log("=== Textract Processing Start ===");
    console.log("S3 Bucket:", s3Bucket);
    console.log("S3 Key:", s3Key);
    console.log("Region:", AWS_REGION);
    console.log("Timestamp:", new Date().toISOString());

    // Tarkista että S3-objekti on olemassa
    try {
        console.log("Checking if S3 object exists...");
        await s3Client.send(new HeadObjectCommand({
            Bucket: s3Bucket,
            Key: s3Key,
        }));
        console.log("S3 object exists and is accessible");
    } catch (error) {
        console.error("S3 object check failed:", error);
        throw new Error(`S3 object not found or not accessible: ${s3Bucket}/${s3Key}`);
    }

    try {
        console.log("Calling AnalyzeExpenseCommand...");
        const expenseCommand = new AnalyzeExpenseCommand({
            Document: {
                S3Object: {
                    Bucket: s3Bucket,
                    Name: s3Key,
                },
            },
        });
        console.log("Expense command params:", JSON.stringify(expenseCommand.input, null, 2));
        console.log("About to send command to Textract...");

        // Lisää timeout-wrapper
        const expenseResultPromise = textractClient.send(expenseCommand);
        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Textract AnalyzeExpense timeout after 120s")), 120000)
        );

        console.log("Textract request sent, waiting for response...");
        const expenseResult = await Promise.race([
            expenseResultPromise,
            timeoutPromise
        ]) as any;

        console.log("AnalyzeExpenseCommand completed successfully");
        console.log("Response metadata:", expenseResult.$metadata);
        console.log("ExpenseResult structure:", {
            hasExpenseDocuments: !!expenseResult.ExpenseDocuments,
            expenseDocumentsCount: expenseResult.ExpenseDocuments?.length || 0,
        });

        console.log("Calling DetectDocumentTextCommand...");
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
            setTimeout(() => reject(new Error("Textract DetectDocumentText timeout after 120s")), 120000)
        );

        const textResult = await Promise.race([
            textResultPromise,
            textTimeoutPromise
        ]) as any;

        console.log("DetectDocumentTextCommand completed");
        console.log("TextResult metadata:", textResult.$metadata);

        console.log("Parsing results...");
        const analysis = parseTextractResults(expenseResult, textResult);
        console.log("=== Textract Processing Complete ===");

        return analysis;
    } catch (error) {
        console.error("=== Textract Error Details ===");
        console.error("Error occurred at:", new Date().toISOString());
        console.error("Error type:", error?.constructor?.name);
        console.error("Error name:", error instanceof Error ? error.name : "Unknown");
        console.error("Error message:", error instanceof Error ? error.message : String(error));

        if (error && typeof error === 'object') {
            console.error("Error keys:", Object.keys(error));
            if ('$metadata' in error) {
                console.error("Error metadata:", (error as any).$metadata);
            }
            if ('Code' in error) {
                console.error("Error code:", (error as any).Code);
            }
            if ('name' in error) {
                console.error("Error name property:", (error as any).name);
            }
        }

        console.error("Full error:", JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
        console.error("=== End Textract Error ===");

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
    console.log("ExpenseResult:", expenseResult);
    if (expenseResult.ExpenseDocuments && expenseResult.ExpenseDocuments.length > 0) {
        const expense = expenseResult.ExpenseDocuments[0];

        if (expense.LineItemGroups) {
            analysis.items = [];
            expense.LineItemGroups.forEach((group: any) => {
                console.log("Group:", group);
                group.LineItems?.forEach((item: any) => {
                    console.log("Item:", JSON.stringify(item, null, 2));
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
    const timeMatch = text.match(/(\d{2}:\d{2})/);
    if (dateMatch) {
        return dateMatch[0] + (timeMatch ? ` ${timeMatch[1]}` : "");
    }
    return new Date().toISOString().split("T")[0];
}

function extractTotalFromText(text: string): number | undefined {
    const totalMatch = text.match(/yhteens[äa]?[:\s]+([\d,.\s]+)/i);
    if (totalMatch) {
        return parseAmount(totalMatch[1]);
    }
    return undefined;
}

