# Receipt Analyzer

A full-stack web application for automatically extracting and managing receipt data using AI-powered OCR. Upload receipt images, and the app intelligently extracts vendor information, dates, totals, VAT, and line items with support for Finnish receipt formats.

## 🚀 Features

- **AI-Powered OCR**: Automatic data extraction from receipt images using AWS Textract
- **User Authentication**: Secure user management with AWS Cognito
- **Receipt Management**: Upload, view, edit, and delete receipts
- **Search & Filter**: Search receipts by vendor, item, amount, or category
- **PDF Generation**: Generate PDFs from receipts on demand
- **Dashboard**: View spending statistics, recent activity, and category breakdowns
- **Real-time Updates**: Status tracking for receipt processing (uploaded → processing → done/error)
- **Finnish Support**: Optimized for Finnish date formats, VAT handling, and receipt structures

## 🏗️ Architecture

The application follows a serverless architecture with separate frontend and backend deployments:

```
┌─────────────────┐         ┌──────────────────┐
│   Frontend      │         │    Backend       │
│   (SolidJS)     │────────▶│  (AWS Lambda)    │
│   Netlify       │         │  API Gateway     │
└─────────────────┘         └──────────────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
              ┌─────▼─────┐    ┌─────▼─────┐    ┌─────▼─────┐
              │ DynamoDB  │    │    S3     │    │ Textract  │
              │ (Metadata)│    │ (Images)  │    │   (OCR)   │
              └───────────┘    └───────────┘    └───────────┘
```

### Tech Stack

**Frontend:**
- [SolidJS](https://www.solidjs.com/) - Reactive UI framework
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [Vite](https://vitejs.dev/) - Build tool and dev server
- [Amazon Cognito Identity JS](https://github.com/aws-amplify/amplify-js/tree/main/packages/amazon-cognito-identity-js) - Authentication

**Backend:**
- [AWS Lambda](https://aws.amazon.com/lambda/) - Serverless compute
- [API Gateway](https://aws.amazon.com/api-gateway/) - REST API
- [AWS DynamoDB](https://aws.amazon.com/dynamodb/) - NoSQL database
- [AWS S3](https://aws.amazon.com/s3/) - Object storage
- [AWS Textract](https://aws.amazon.com/textract/) - OCR service
- [AWS Cognito](https://aws.amazon.com/cognito/) - User authentication
- [PDFKit](https://pdfkit.org/) - PDF generation
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript

## 📁 Project Structure

```
receipt-analyzer/
├── src/                          # Frontend source code
│   ├── components/              # React/SolidJS components
│   │   ├── Dashboard.tsx       # Main dashboard view
│   │   ├── Receipts.tsx        # Receipts list view
│   │   ├── ReceiptDetail.tsx   # Individual receipt view
│   │   ├── UploadReceipt.tsx   # Receipt upload component
│   │   └── ...
│   ├── lib/                     # Frontend utilities
│   │   ├── api.ts              # API client
│   │   ├── auth.ts             # Authentication logic
│   │   └── receiptsStore.ts   # State management
│   ├── App.tsx                 # Main app component
│   └── AppContent.tsx          # App routing logic
├── backend/                     # Backend Lambda functions
│   ├── src/
│   │   ├── processReceipt.ts   # Upload & process receipt
│   │   ├── getReceipts.ts      # List all receipts
│   │   ├── getReceipt.ts       # Get single receipt
│   │   ├── updateReceipt.ts    # Update receipt data
│   │   ├── deleteReceipt.ts    # Delete receipt
│   │   ├── getReceiptPdf.ts    # Generate PDF
│   │   ├── ocr.ts              # Textract integration
│   │   ├── db.ts               # DynamoDB operations
│   │   ├── s3.ts               # S3 operations
│   │   └── preSignUp.ts        # Cognito pre-signup trigger
│   ├── dist/                    # Compiled JavaScript
│   └── package.json
├── dist/                        # Frontend build output
├── package.json                 # Frontend dependencies
└── README.md                    # This file
```

## 🛠️ Setup

### Prerequisites

- Node.js 18+ and npm
- AWS Account with appropriate permissions
- AWS CLI configured (for backend deployment)

### Frontend Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set environment variables:**
   Create a `.env` file in the root directory:
   ```env
   VITE_API_BASE_URL=https://your-api-gateway-url.execute-api.region.amazonaws.com/dev
   VITE_COGNITO_USER_POOL_ID=your-user-pool-id
   VITE_COGNITO_CLIENT_ID=your-client-id
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`

4. **Build for production:**
   ```bash
   npm run build
   ```

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure AWS credentials:**
   ```bash
   export AWS_ACCESS_KEY_ID=your-access-key
   export AWS_SECRET_ACCESS_KEY=your-secret-key
   export AWS_REGION=us-east-1
   ```

4. **Set environment variables:**
   ```bash
   export RECEIPTS_TABLE=receipts
   export RECEIPTS_BUCKET=receipt-analyzer-uploads
   ```

5. **Build and package:**
   ```bash
   npm run build
   npm run package
   ```

6. **Deploy Lambda functions:**
   Upload `lambda-deployment.zip` to AWS Lambda or use your preferred deployment method (Serverless Framework, AWS SAM, etc.)

### AWS Resources Setup

You'll need to create the following AWS resources:

1. **DynamoDB Table** (`receipts`)
   - Partition Key: `id` (String)
   - Sort Key: `clientId` (String)
   - Enable point-in-time recovery (recommended)

2. **S3 Bucket** (`receipt-analyzer-uploads`)
   - Enable public read access for uploaded images (via bucket policy)
   - Create folders: `receipts/` and `pdfs/`

3. **Cognito User Pool**
   - Create a user pool with email/username sign-in
   - Configure password policy
   - Set up Pre Sign-up Lambda trigger (use `backend/src/preSignUp.ts`)

4. **API Gateway**
   - Create REST API
   - Configure CORS
   - Set up routes:
     - `POST /receipts/process`
     - `GET /receipts`
     - `GET /receipts/{id}`
     - `PATCH /receipts/{id}`
     - `DELETE /receipts/{id}`
     - `GET /receipts/{id}/pdf`

5. **Lambda Functions**
   - Create Lambda functions for each endpoint
   - Set appropriate IAM roles with permissions for:
     - DynamoDB (read/write)
     - S3 (read/write)
     - Textract (invoke)
     - Cognito (read user attributes)

6. **IAM Policies**
   - Lambda execution role needs:
     - `dynamodb:GetItem`, `dynamodb:PutItem`, `dynamodb:Query`, `dynamodb:DeleteItem`
     - `s3:GetObject`, `s3:PutObject`, `s3:PutObjectAcl`
     - `textract:AnalyzeExpense`, `textract:DetectDocumentText`
     - `logs:CreateLogGroup`, `logs:CreateLogStream`, `logs:PutLogEvents`

## 📡 API Endpoints

### Authentication
All endpoints require authentication via Cognito JWT tokens (except registration/login).

### Receipt Endpoints

#### Upload and Process Receipt
```http
POST /receipts/process
Content-Type: application/json

{
  "fileName": "receipt.jpg",
  "fileBuffer": "base64-encoded-image-data",
  "contentType": "image/jpeg"
}
```

#### Get All Receipts
```http
GET /receipts
```
Returns: `{ receipts: Receipt[], totalSpent: number }`

#### Get Single Receipt
```http
GET /receipts/{receiptId}
```

#### Update Receipt
```http
PATCH /receipts/{receiptId}
Content-Type: application/json

{
  "analysis": {
    "vendor": "Store Name",
    "date": "2024-01-15",
    "total": 45.99,
    "vat": 10.00,
    "items": [...]
  }
}
```

#### Delete Receipt
```http
DELETE /receipts/{receiptId}
```

#### Generate PDF
```http
GET /receipts/{receiptId}/pdf
```
Returns: `{ pdfUrl: string }` - Public S3 URL to generated PDF

## 🔄 Receipt Processing Flow

1. **Upload**: User uploads receipt image → Stored in S3
2. **Processing**: Lambda triggers Textract OCR analysis (async)
3. **Extraction**: Textract extracts structured data (vendor, date, items, totals)
4. **Storage**: Extracted data saved to DynamoDB
5. **Completion**: Status updated to `done` or `error`

### Status States

- `uploaded` - File uploaded, waiting for processing
- `processing` - OCR analysis in progress
- `done` - Analysis complete, results available
- `error` - Processing failed

## 🧪 Development

### Running Locally

**Frontend:**
```bash
npm run dev
```

**Backend:**
For local Lambda testing, use [SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-install.html) or [Serverless Framework](https://www.serverless.com/).

### Testing

Currently, the project doesn't include automated tests. Consider adding:
- Unit tests for OCR parsing logic
- Integration tests for API endpoints
- E2E tests for critical user flows

## 📦 Deployment

### Frontend (Netlify)

1. Connect your GitHub repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variables in Netlify dashboard

### Backend (AWS Lambda)

1. Build the project: `npm run build`
2. Package for deployment: `npm run package`
3. Upload `lambda-deployment.zip` to Lambda
4. Configure API Gateway routes
5. Set Lambda environment variables

### CI/CD

The project structure supports GitHub Actions workflows:

- **Frontend**: Deploy to Netlify on push to `main`
- **Backend**: Deploy Lambda functions on changes to `backend/`

## 🔒 Security Considerations

- All API endpoints require Cognito authentication
- Receipts are user-scoped (filtered by `clientId`)
- S3 bucket policies restrict access appropriately
- CORS configured for frontend domain only
- Sensitive data (API keys, secrets) stored in environment variables

## 🐛 Troubleshooting

### Common Issues

**Textract timeout:**
- Increase Lambda timeout (up to 15 minutes)
- Check S3 object permissions
- Verify Textract service limits

**CORS errors:**
- Ensure API Gateway CORS is configured
- Check `Access-Control-Allow-Origin` headers

**Authentication failures:**
- Verify Cognito User Pool ID and Client ID
- Check token expiration
- Ensure Pre Sign-up Lambda trigger is configured

**Empty PDF generation:**
- Verify S3 permissions for PDF upload
- Check PDFKit font configuration
- Review CloudWatch logs for errors

## 📝 License

MIT

## 🤝 Contributing

Contributions welcome! Please feel free to submit a Pull Request.

## 📧 Contact

For questions or issues, please open an issue on GitHub.

---

Built with ❤️ using SolidJS, AWS Lambda, and AWS Textract
