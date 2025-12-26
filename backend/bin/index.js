"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bucketName = void 0;
const aws = require("@pulumi/aws");
// Create an AWS resource (S3 Bucket)
const bucket = new aws.s3.Bucket("my-bucket");
// Export the name of the bucket
exports.bucketName = bucket.id;
//# sourceMappingURL=index.js.map