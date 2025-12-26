"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadReceiptToS3 = uploadReceiptToS3;
const client_s3_1 = require("@aws-sdk/client-s3");
const config_1 = require("./config");
const s3Client = new client_s3_1.S3Client({});
async function uploadReceiptToS3(receiptId, buffer, fileName, contentType) {
    const key = `receipts/${receiptId}/${fileName}`;
    await s3Client.send(new client_s3_1.PutObjectCommand({
        Bucket: config_1.RECEIPTS_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: contentType,
    }));
    return {
        s3Key: key,
        s3Url: `s3://${config_1.RECEIPTS_BUCKET}/${key}`,
    };
}
//# sourceMappingURL=s3.js.map