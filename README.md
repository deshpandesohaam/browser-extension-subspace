# Clueso Chrome Extension

Chrome extension for recording screen and creating product videos with Clueso.

## Setup

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `extension` directory

## Features

- **Screen Recording**: Record your screen, window, or tab
- **Project Selection**: Choose which project to save recordings to
- **Automatic Upload**: Recordings are automatically saved to your account

## Usage

1. Click the Clueso extension icon in your browser
2. Select a project from the dropdown
3. Click "Start Recording"
4. Choose what to record (screen, window, or tab)
5. Click "Stop Recording" when done
6. Your recording will be saved to the selected project

## Authentication

The extension automatically detects when you're logged into the Clueso web app and uses your session token for API requests.

## Development Notes

- The extension communicates with the backend API at `http://localhost:3001`
- Recordings are saved as WebM format
- In production, you would need to upload files to cloud storage (S3, etc.) before creating the recording record

# Browser Extension Assignment

## Description
This project is a browser extension developed as part of an assignment. It includes a popup interface, background script, and content script to demonstrate core Chrome Extension functionality.

## Files Included
- `manifest.json` – Extension configuration
- `popup.html` – Popup UI
- `popup.js` – Popup logic
- `background.js` – Background/service worker logic
- `content.js` – Content script injected into webpages

## How to Run / Install
1. Clone or download this repository
2. Open Google Chrome
3. Go to `chrome://extensions`
4. Enable **Developer Mode**
5. Click **Load unpacked**
6. Select the extension folder

## Tech Stack
- JavaScript
- HTML
- CSS
- Chrome Extensions API

## Submission Note
This repository contains the complete source code for the browser extension assignment.

## Related Project
Main application repository:  
https://github.com/deshpandesohaam/SubSpace


