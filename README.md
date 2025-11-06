# LetMeExplain: Constructive Feedback App

![LetMeExplain Logo](data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>💬</text></svg>)

"LetMeExplain" is a modern web application designed to bridge the gap between customer feedback and actionable business insights. It transforms raw, potentially emotional or unconstructive customer comments into polite, specific, and valuable suggestions using the power of Google's Gemini AI. This helps businesses understand customer sentiment better and empowers customers to provide more effective input.

The application also includes a dedicated dashboard for business owners to manage their establishments and easily generate QR codes, streamlining the feedback collection process.

## Table of Contents

-   [Introduction](#introduction)
-   [Features](#features)
-   [Technology Stack](#technology-stack)
-   [Getting Started](#getting-started)
    -   [Prerequisites](#prerequisites)
    -   [Firebase Setup](#firebase-setup)
    -   [Google Gemini API Key](#google-gemini-api-key)
    -   [Installation](#installation)
    -   [Running the Application](#running-the-application)
-   [Usage](#usage)
    -   [Customer Feedback Flow](#customer-feedback-flow)
    -   [Business Owner Dashboard](#business-owner-dashboard)
-   [Project Structure](#project-structure)
-   [Development Guidelines & Quality](#development-guidelines--quality)
-   [Firebase Integration Status](#firebase-integration-status)
-   [Future Enhancements](#future-enhancements)
-   [License](#license)

## Introduction

In today's competitive landscape, customer feedback is gold. However, it's often delivered in ways that are difficult for businesses to process directly. "LetMeExplain" acts as an intelligent intermediary. Customers can express their honest opinions without filters, and our AI, powered by Google Gemini, refines these into polished, constructive suggestions. This not only enhances the feedback experience for customers but also provides businesses with clear, actionable insights for improvement.

## Features

-   **AI-Powered Feedback Transformation**: Leverages Google Gemini API to convert raw, sometimes negative, customer comments into three distinct, constructive, and polite suggestions.
-   **Customer Feedback Submission**: Users can easily select a business (either from a list or via a direct link/QR code) and submit their feedback.
-   **Suggestion Selection**: After AI processing, customers choose the most appropriate constructive suggestion that reflects their original intent.
-   **Optional Contact Information**: Provides an option for customers to leave their contact details (name, email, phone) if they wish to receive updates or specials from the business.
-   **Business Owner Dashboard**: A dedicated interface for business owners to:
    -   View their registered businesses (currently mocked).
    -   Generate and download QR codes that link directly to the feedback form for their specific business.
    -   (Future) View aggregated feedback and customer contact information.
-   **Dynamic Client-Side Routing**: Utilizes URL hashes (`#form`, `#llm_selection`, `#thank_you`, `#owner`) for seamless navigation between different application states without full page reloads.
-   **Session Persistence**: Uses `sessionStorage` to maintain the state of the feedback submission process across page refreshes or direct URL access, ensuring a smooth user experience.
-   **Responsive User Interface**: Built with Tailwind CSS for a modern, clean, and mobile-first design that adapts to various screen sizes.
-   **Robust Error Handling**: Implements error boundaries and user-friendly messages for API failures or unexpected application states.

## Technology Stack

-   **Frontend**:
    -   [**React**](https://reactjs.org/): A JavaScript library for building user interfaces.
    -   [**TypeScript**](https://www.typescriptlang.org/): A typed superset of JavaScript that compiles to plain JavaScript.
    -   [**Tailwind CSS**](https://tailwindcss.com/): A utility-first CSS framework for rapidly building custom designs.
-   **AI Integration**:
    -   [**Google Gemini API (`@google/genai`)**](https://ai.google.dev/): Used for generating constructive feedback suggestions from raw customer comments.
-   **Backend (Currently Mocked)**:
    -   `services/apiService.ts`: Simulates network requests for fetching business data, submitting feedback, and storing contact information. This will be replaced by Firebase.
-   **Backend (Planned/Configured)**:
    -   [**Firebase Firestore**](https://firebase.google.com/docs/firestore): A NoSQL cloud database for storing business, feedback, and user data.
    -   [**Firebase Authentication**](https://firebase.google.com/docs/auth): For user (business owner) login and management.
-   **Tooling**:
    -   `esbuild` (implicit): For bundling and transpilation in a modern ESM environment.

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

Before you begin, ensure you have the following installed:

-   [**Node.js**](https://nodejs.org/en/download/) (LTS version recommended)
-   [**npm**](https://www.npmjs.com/) (comes with Node.js) or [**Yarn**](https://yarnpkg.com/lang/en/docs/install/)
-   A [**Google Cloud Project**](https://cloud.google.com/resource-manager/docs/creating-managing-projects) for Firebase and Gemini API access.

### Firebase Setup

While the app currently uses mock API services, it is fully configured for Firebase. You **MUST** set up Firebase if you intend to move beyond mock data.

Please refer to the dedicated `FIREBASE_SETUP.md` file for detailed instructions on how to set up your Firebase project, enable Firestore and Authentication, and obtain your configuration.

**TL;DR for Firebase Setup:**
1.  Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2.  Enable Firestore Database and Firebase Authentication (Email/Password).
3.  Register a web app in Project Settings to get your `firebaseConfig`.
4.  Update your `.env` file with these values (see `.env.example`).
5.  Review `src/config/firestoreSchema.md` for the planned database structure.

### Google Gemini API Key

You need an API key to interact with the Google Gemini model.

1.  Go to [Google AI Studio](https://aistudio.google.com/app/apikey).
2.  Create a new API key.
3.  Add this key to your environment variables.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone [repository-url]
    cd let-me-explain
    ```
    **NOTE**: Since you're working directly in the AI Studio environment, this step is handled for you.

2.  **Create a `.env` file:**
    In the root of your project directory, create a file named `.env` and add your API keys.

    ```bash
    cp .env.example .env
    ```

3.  **Populate `.env` with your keys:**
    Edit the `.env` file with your actual Google Gemini API key and Firebase configuration details:

    ```env
    # Google Gemini API Key for @google/genai
    API_KEY="YOUR_GOOGLE_GEMINI_API_KEY"

    # Firebase Configuration (from FIREBASE_SETUP.md)
    REACT_APP_FIREBASE_API_KEY="YOUR_FIREBASE_API_KEY"
    REACT_APP_FIREBASE_AUTH_DOMAIN="YOUR_FIREBASE_AUTH_DOMAIN"
    REACT_APP_FIREBASE_PROJECT_ID="YOUR_FIREBASE_PROJECT_ID"
    REACT_APP_FIREBASE_STORAGE_BUCKET="YOUR_FIREBASE_STORAGE_BUCKET"
    REACT_APP_FIREBASE_MESSAGING_SENDER_ID="YOUR_FIREBASE_MESSAGING_SENDER_ID"
    REACT_APP_FIREBASE_APP_ID="YOUR_FIREBASE_APP_ID"
    ```
    **Important**: For `API_KEY` (Gemini), `process.env.API_KEY` is automatically provided by the AI Studio environment. You generally don't need to manually set this in your `.env` for AI Studio deployment, but it's good practice for local development or other deployment targets. For Firebase, the `REACT_APP_FIREBASE_` prefixes are crucial for React to expose these variables client-side.

4.  **Install dependencies:**
    ```bash
    npm install
    # OR
    yarn install
    ```

### Running the Application

Once dependencies are installed and your `.env` is configured, you can start the development server:

```bash
npm start
# OR
yarn start
```

This will typically open the application in your browser at `http://localhost:3000`.

## Usage

### Customer Feedback Flow

1.  **Access the Form**:
    -   Navigate to `http://localhost:3000`.
    -   You can also access a specific business's form directly using a URL parameter, e.g., `http://localhost:3000?businessId=biz123`. This is useful for QR code scanning.
2.  **Select Business**: If no `businessId` is provided in the URL, you can select a business from a dropdown list (mock data is shown).
3.  **Submit Raw Feedback**: Type your comment (e.g., "The coffee was lukewarm and the service was slow!"). There's a character limit to guide input.
4.  **AI Transformation**: After submission, the app uses Gemini AI to generate three constructive suggestions based on your raw comment.
5.  **Select Best Suggestion**: Choose the suggestion that best captures your sentiment. You can also regenerate suggestions if you're not satisfied.
6.  **Thank You & Contact**: On the thank you page, you have the option to provide your name, email, or phone number to sign up for specials and deals from the business. You can also skip this step.

### Business Owner Dashboard

1.  **Access Dashboard**: Navigate to `http://localhost:3000#owner`.
2.  **View Businesses**: See a list of your registered businesses (currently mock data).
3.  **Generate QR Code**: For each business, a QR code is displayed. Scanning this QR code will take customers directly to the feedback form for that specific business (`?businessId=YOUR_BUSINESS_ID`).
4.  **Download QR Code**: Click "Download QR" to save the QR code image for printing or sharing.
5.  **Future Features**: In a fully integrated Firebase setup, this dashboard would show actual customer feedback and allow owners to add/manage businesses.

## Project Structure

```
.
├── public/                       # Public assets (e.g., index.html)
├── src/
│   ├── components/               # Reusable React components (Button, LoadingSpinner, etc.)
│   │   ├── BusinessFeedbackForm.tsx  # Form for submitting raw feedback
│   │   ├── BusinessOwnerDashboard.tsx # Dashboard for business owners
│   │   ├── Button.tsx            # Generic button component
│   │   ├── LLMResponseSelection.tsx # Component to select AI-generated suggestions
│   │   ├── LoadingSpinner.tsx    # Loading spinner component
│   │   └── ThankYouPage.tsx      # Post-feedback thank you and contact form
│   ├── config/                   # Configuration files
│   │   ├── firebaseConfig.ts     # Firebase initialization and exports (db, auth)
│   │   └── firestoreSchema.md    # Documentation for Firestore database schema
│   ├── services/                 # API communication and external services
│   │   ├── apiService.ts         # Mock API calls for business/feedback operations
│   │   └── geminiService.ts      # Google Gemini API integration
│   ├── App.tsx                   # Main application component, handles routing and state
│   ├── constants.ts              # Global constants and mock data
│   ├── index.tsx                 # React app entry point
│   └── types.ts                  # TypeScript interfaces for data structures
├── .env.example                  # Example environment variables file
├── FIREBASE_SETUP.md             # Detailed Firebase setup instructions
├── index.html                    # Main HTML file
├── metadata.json                 # App metadata for AI Studio
├── package.json                  # Project dependencies and scripts
├── README.md                     # This README file
└── tsconfig.json                 # TypeScript configuration
```

## Development Guidelines & Quality

The project adheres to the following quality standards and development guidelines:

-   **Clean and Modular Code**: Prioritizes separation of concerns, readability, and maintainability.
-   **TypeScript**: Ensures type safety throughout the application, reducing runtime errors.
-   **Responsiveness**: Uses Tailwind CSS to deliver a responsive design that works across various devices.
-   **Accessibility**: UI components are designed with accessibility in mind, including semantic HTML and ARIA attributes where appropriate.
-   **Cross-Browser Compatibility**: Tested to function correctly across modern web browsers.
-   **Performance**: Focus on efficient rendering and API calls, especially when interacting with AI models.
-   **Google GenAI SDK Best Practices**: Strict adherence to the provided guidelines for Gemini API usage, including initialization, model selection, error handling, and output extraction.

## Firebase Integration Status

The `src/config/firebaseConfig.ts` and `src/config/firestoreSchema.md` files are set up and ready for Firebase integration. However, the current `services/apiService.ts` still uses mock data and does *not* interact with Firestore.

**Next Steps for Firebase Integration:**

1.  Update `services/apiService.ts` to use Firebase Firestore for `getAllBusinesses`, `getBusinessById`, `submitFeedback`, `submitContactInfo`, and `getOwnerBusinesses`.
2.  Implement Firebase Authentication for the "Business Owner Login" flow.
3.  Ensure Firestore security rules (as outlined in `FIREBASE_SETUP.md`) are properly configured to protect data.

## Future Enhancements

-   **Full Firebase Integration**: Replace all mock API calls with actual Firebase Firestore and Authentication logic.
-   **User Authentication**: Implement business owner login using Firebase Auth.
-   **Real Feedback Storage & Retrieval**: Allow business owners to view actual feedback submitted to their businesses, stored in Firestore.
-   **Admin Panel for Businesses**: Enable owners to add, edit, or delete their businesses directly from the dashboard.
-   **Feedback Analytics**: Provide aggregated views, sentiment analysis, and trends for feedback data.
-   **Notifications**: Implement notifications for new feedback submissions.
-   **More AI Models**: Experiment with different Gemini models for advanced feedback processing or other related features.
-   **PWA Capabilities**: Enhance offline support and installability as a Progressive Web App.

## License

This project is open-source and available under the [MIT License](LICENSE).

---
