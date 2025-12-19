// Listen for messages from the extension or page
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "getToken") {
    // Try to get token from localStorage if we're on the app domain
    if (
      window.location.hostname === "localhost" &&
      window.location.port === "3000"
    ) {
      const token = localStorage.getItem("token");
      if (token) {
        chrome.storage.local.set({ token });
        sendResponse({ token });
      }
    }
  }
});

// If we're on the login page and user successfully logs in, capture the token
if (
  window.location.hostname === "localhost" &&
  window.location.port === "3000"
) {
  // Monitor for token in localStorage
  setInterval(() => {
    const token = localStorage.getItem("token");
    if (token) {
      chrome.runtime.sendMessage({ action: "setToken", token });
    }
  }, 1000);
}
