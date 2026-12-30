# Web App IaC

Three-tier web app on AWS.

| Tier | Service | Code |
|---|---|---|
| Presentation | S3 + CloudFront | `frontend/` |
| Logic | Lambda (`RetrieveUserData`, Node.js) + API Gateway REST API (`UserRequestAPI`) | `backend/index.mjs` |
| Data | DynamoDB table `UserData` (partition key `userId`, String) | `backend/sample-user.json` |

## Setup

1. **S3**: create a bucket named `web-app-iac-three-tier-<unique-name>` (default settings) and upload `frontend/*`.
2. **DynamoDB**: create table `UserData` with partition key `userId` (String). Add the item from `backend/sample-user.json`.
3. **Lambda**: create function `RetrieveUserData` (Node.js, x86_64) and paste `backend/index.mjs`. Set the env var `ALLOWED_ORIGIN` to your CloudFront URL (`https://<id>.cloudfront.net`). Attach `AmazonDynamoDBReadOnlyAccess` to its execution role.
4. **API Gateway**: create a Regional REST API `UserRequestAPI`, a `/users` resource, and a `GET` method with Lambda proxy integration to `RetrieveUserData`. Deploy to a stage named `prod`.
5. **CORS**: enable CORS on `/users` (GET, OPTIONS) with your CloudFront domain as the allowed origin, then redeploy `prod`.
6. **CloudFront**: create a distribution with the S3 bucket as origin (use Origin Access Control) and default root object `index.html`.
7. **Connect**: set `API_URL` in `frontend/script.js` to the `prod` Invoke URL and re-upload it to S3.

Test the API: `<invoke-url>/users?userId=1`.

## Expected cost

For a learning or demo deployment (one user, a few hundred requests, three tiny files, one table item), expect **about $0.00 to $0.05 per month**, and usually $0.00 if the account is within the AWS Free Tier. The figures below are approximate US East (N. Virginia) list prices. Prices vary by region and change over time, so check the linked pricing pages before deploying.

| Service | Pricing | Demo usage |
|---|---|---|
| [S3](https://aws.amazon.com/s3/pricing/) | $0.023 per GB-month stored, $0.005 per 1,000 PUT requests, $0.0004 per 1,000 GET requests | Under 1 MB stored, a few requests: under $0.01 |
| [CloudFront](https://aws.amazon.com/cloudfront/pricing/) | Free tier of 1 TB data transfer out and 10 million requests per month. After that, about $0.085 per GB and $0.01 per 10,000 HTTPS requests | Within the free tier: $0.00 |
| [Lambda](https://aws.amazon.com/lambda/pricing/) | Free tier of 1 million requests and 400,000 GB-seconds per month. After that, $0.20 per million requests plus $0.0000166667 per GB-second | Within the free tier: $0.00 |
| [API Gateway (REST API)](https://aws.amazon.com/api-gateway/pricing/) | $3.50 per million requests. New accounts may get 1 million free requests per month for 12 months | A few hundred requests: under $0.01 |
| [DynamoDB](https://aws.amazon.com/dynamodb/pricing/) | On-demand: about $0.625 per million writes and $0.125 per million reads. 25 GB of storage is free, then $0.25 per GB-month | One item: $0.00 |
| [CloudWatch Logs](https://aws.amazon.com/cloudwatch/pricing/) (Lambda logs) | $0.50 per GB ingested, with 5 GB free per month | Kilobytes of logs: $0.00 |

### What would raise the cost

- **Traffic.** API Gateway is the first service to cost real money at scale: 1 million requests is about $3.50, and 10 million is about $35. Lambda and DynamoDB add small amounts on top.
- **CloudFront data transfer** above 1 TB per month.
- **Forgotten resources.** Nothing here has an hourly charge, but a bucket, table, or API left running with public traffic keeps accruing usage charges. Follow the clean-up steps below when you are done.
- **Provisioned DynamoDB capacity.** The console's default table settings use provisioned capacity, which stays free only within the 25 read and 25 write capacity unit free tier. Choose on-demand if you want pay-per-request billing.

To avoid surprises, set up an [AWS Budget](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-create.html) alert (for example, $1) before you deploy.

## Clean up

Delete in this order: CloudFront distribution (disable first), S3 bucket (empty first), API Gateway API, Lambda function, DynamoDB table.
