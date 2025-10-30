## Real-Time Chat App with Ably

This project is a real-time chat application built with React and Ably Realtime, allowing users to send and receive messages instantly.
Messages are retained for 72 hours (3 days) using Ably’s message history feature and are stored locally for persistence across page refreshes.

## Features

Real-time messaging using Ably Realtime API.

Automatically subscribes to a channel for live message updates.

72-hour (3-day) message history retrieval via Ably.

Local message persistence using localStorage.

Responsive and user-friendly UI with colorful design.

## Setup Instructions
1. Clone the repository
git clone https://github.com/MariamShamia2002/ably-chat.git
cd ably-chat

2. Install dependencies
npm install ably

3. Get an Ably API key
Go to Ably Dashboard
 and create an account.
Create a new app inside your dashboard.
Copy the API Key from the "API Keys" tab.

4. Configure the Ably key
Create a .env file in the project root and add:
REACT_APP_ABLY_API_KEY=your-ably-api-key-here

5. Run the development server
npm start

## How It Works

The app connects to Ably using your API key.
It subscribes to a channel (e.g., chat-room) to receive messages in real time.
When you send a message, it publishes the message to the same channel.
Ably automatically stores the messages for 72 hours (3 days).
The app retrieves the last 3 days of messages using Ably’s channel.history() function.
Messages are also cached locally in the browser using localStorage for quick reload.

## Deployment
To build for production:
npm run build
