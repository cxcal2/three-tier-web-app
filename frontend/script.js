// Replace with your API Gateway prod stage Invoke URL (no trailing slash),
// e.g. https://abc123.execute-api.us-west-2.amazonaws.com/prod
const API_URL = "[YOUR-PROD-API-URL]";

const form = document.getElementById("user-form");
const result = document.getElementById("result");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const userId = document.getElementById("userId").value.trim();
  result.textContent = "Loading...";
  try {
    const response = await fetch(`${API_URL}/users?userId=${encodeURIComponent(userId)}`);
    const data = await response.json();
    result.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    console.error(err);
    result.textContent = "Request failed. Check the API URL and CORS settings.";
  }
});
