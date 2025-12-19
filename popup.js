const API_URL = "http://localhost:3001";

// Check authentication
async function checkAuth() {
  const token = await chrome.storage.local.get("token");
  return token.token;
}

// Load projects
async function loadProjects() {
  const token = await checkAuth();
  if (!token) {
    document.getElementById("login-section").style.display = "block";
    document.getElementById("main-section").style.display = "none";
    return;
  }

  try {
    const response = await fetch(`${API_URL}/api/projects`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const projects = await response.json();
      const select = document.getElementById("project-select");
      select.innerHTML = '<option value="">Select a project...</option>';
      projects.forEach((project) => {
        const option = document.createElement("option");
        option.value = project.id;
        option.textContent = project.name;
        select.appendChild(option);
      });
    } else {
      throw new Error("Failed to load projects");
    }
  } catch (error) {
    console.error("Error loading projects:", error);
  }
}

// Start recording
async function startRecording() {
  const projectId = document.getElementById("project-select").value;
  if (!projectId) {
    alert("Please select a project first");
    return;
  }

  const token = await checkAuth();
  if (!token) {
    alert("Please log in first");
    return;
  }

  // Request screen capture
  chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    try {
      const streamId = await chrome.desktopCapture.chooseDesktopMedia(
        ["screen", "window", "tab"],
        tabs[0],
        async (streamId) => {
          if (streamId) {
            // Send message to background script to start recording
            chrome.runtime.sendMessage({
              action: "startRecording",
              streamId,
              projectId,
              token,
            });

            document.getElementById("status").textContent = "Recording...";
            document.getElementById("status").className = "status recording";
            document.getElementById("start-recording").style.display = "none";
            document.getElementById("stop-recording").style.display = "block";
          }
        }
      );
    } catch (error) {
      console.error("Error starting recording:", error);
      alert("Failed to start recording");
    }
  });
}

// Stop recording
function stopRecording() {
  chrome.runtime.sendMessage({ action: "stopRecording" });
  document.getElementById("status").textContent = "Processing...";
  document.getElementById("start-recording").style.display = "block";
  document.getElementById("stop-recording").style.display = "none";
}

// Listen for recording status updates
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "recordingStopped") {
    document.getElementById("status").textContent = "Recording saved!";
    document.getElementById("status").className = "status idle";
    setTimeout(() => {
      document.getElementById("status").textContent = "Ready to record";
    }, 2000);
  }
});

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  loadProjects();
  document
    .getElementById("start-recording")
    .addEventListener("click", startRecording);
  document
    .getElementById("stop-recording")
    .addEventListener("click", stopRecording);
  document.getElementById("open-login").addEventListener("click", () => {
    chrome.tabs.create({ url: "http://localhost:3000/login" });
  });
});
