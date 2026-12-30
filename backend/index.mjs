import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";

const ddbClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const ddb = DynamoDBDocumentClient.from(ddbClient);

// Set ALLOWED_ORIGIN to your CloudFront domain, e.g. https://dxxxx.cloudfront.net
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

const response = (statusCode, body) => ({
  statusCode,
  headers: {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  },
  body: JSON.stringify(body),
});

export async function handler(event) {
  const userId = event.queryStringParameters?.userId;
  if (!userId) {
    return response(400, { message: "userId query parameter is required" });
  }

  try {
    const { Item } = await ddb.send(
      new GetCommand({ TableName: "UserData", Key: { userId } })
    );
    return Item ? response(200, Item) : response(404, { message: "No user data found" });
  } catch (err) {
    console.error("Unable to retrieve data:", err);
    return response(500, { message: "Failed to retrieve user data" });
  }
}
