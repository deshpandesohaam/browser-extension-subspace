const API_URL = "http://localhost:3001";

let mediaRecorder;
let recordedChunks = [];
let currentRecording = null;

// Handle messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "startRecording") {
    startRecording(message.streamId, message.projectId, message.token);
  } else if (message.action === "stopRecording") {
    stopRecording();
  }
});

// Start recording
async function startRecording(streamId, projectId, token) {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        mandatory: {
          chromeMediaSource: "desktop",
          chromeMediaSourceId: streamId,
        },
      },
    });

    recordedChunks = [];
    mediaRecorder = new MediaRecorder(stream, {
      mimeType: "video/webm",
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = async () => {
      const blob = new Blob(recordedChunks, { type: "video/webm" });
      await uploadRecording(blob, projectId, token);
      stream.getTracks().forEach((track) => track.stop());
    };

    mediaRecorder.start();
    currentRecording = { projectId, token };

    // Notify popup
    chrome.runtime.sendMessage({ action: "recordingStarted" });
  } catch (error) {
    console.error("Error starting recording:", error);
    chrome.runtime.sendMessage({
      action: "recordingError",
      error: error.message,
    });
  }
}

// Stop recording
function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
}

// Upload recording
async function uploadRecording(blob, projectId, token) {
  try {
    // Create form data
    const formData = new FormData();
    formData.append("file", blob, `recording-${Date.now()}.webm`);
    formData.append("projectId", projectId);
    formData.append("title", `Recording ${new Date().toLocaleString()}`);

    // Note: In a real implementation, you would need to upload to a storage service
    // and then create the recording record via API
    // For now, we'll create the recording record directly

    const response = await fetch(`${API_URL}/api/recordings`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        projectId,
        title: `Recording ${new Date().toLocaleString()}`,
        description: "Screen recording from Clueso extension",
        status: "PENDING",
      }),
    });

    if (response.ok) {
      chrome.runtime.sendMessage({ action: "recordingStopped" });
      // Open dashboard in new tab
      chrome.tabs.create({ url: "http://localhost:3000/dashboard" });
    } else {
      throw new Error("Failed to save recording");
    }
  } catch (error) {
    console.error("Error uploading recording:", error);
    chrome.runtime.sendMessage({
      action: "recordingError",
      error: error.message,
    });
  }
}

// Handle token from content script (when user logs in)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "setToken") {
    chrome.storage.local.set({ token: message.token });
    sendResponse({ success: true });
  }
});
