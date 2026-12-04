
const originalUrlInput = document.getElementById("originalUrl");
const shortenBtn = document.getElementById("shortenBtn");
const resultDiv = document.getElementById("result");
const shortUrlInput = document.getElementById("shortUrl");
const copyBtn = document.getElementById("copyBtn");
const status = document.getElementById("status");

const API_URL = "https://linkforge-kv24.onrender.com/api/v1/links";

// Capture the current tab URL
async function getCurrentTabUrl() {
    const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    if (!tab || !tab.url) {
        throw new Error("Unable to get current tab URL");
    }

    return tab.url;
}

// Load current URL when popup opens
document.addEventListener("DOMContentLoaded", async () => {
    try {
        const url = await getCurrentTabUrl();
        originalUrlInput.value = url;
    } catch (error) {
        status.textContent = error.message;
    }
});

// Generate short URL
shortenBtn.addEventListener("click", async () => {
    try {
        const originalUrl = originalUrlInput.value;

        if (!originalUrl) {
            status.textContent = "No URL found!";
            return;
        }

        shortenBtn.disabled = true;
        shortenBtn.textContent = "Generating...";
        status.textContent = "";

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                originalUrl: originalUrl
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || data.error || "Failed to shorten URL");
        }

        if (!data.shortUrl) {
            throw new Error("Short URL missing from API response");
        }

        shortUrlInput.value = data.shortUrl;
        resultDiv.hidden = false;
        status.textContent = "URL shortened successfully!";

    } catch (error) {
        status.textContent = error.message;
    } finally {
        shortenBtn.disabled = false;
        shortenBtn.textContent = "Shorten URL";
    }
});

// Copy short URL
copyBtn.addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(shortUrlInput.value);
        status.textContent = "Copied to clipboard!";
    } catch (error) {
        status.textContent = "Unable to copy URL.";
    }
});
