# Firebase Setup Instructions

Follow these steps to configure Firebase for LetMeExplain.

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project" or use existing Google Cloud project
3. Name it (e.g., "LetMeExplain" or "letmeexplain-app")
4. **IMPORTANT:** Use the SAME Google Cloud project as your AI Studio app
5. Accept terms and create project

## Step 2: Enable Firestore Database

1. In Firebase Console, click "Firestore Database" in left menu
2. Click "Create Database"
3. Choose "Start in TEST mode" (we'll add security rules later)
4. Select your region (choose closest to your users)
5. Click "Enable"

## Step 3: Enable Firebase Authentication

1. In Firebase Console, click "Authentication" in left menu
2. Click "Get Started"
3. Click "Sign-in method" tab
4. Enable "Email/Password" provider
5. Click "Save"

## Step 4: Get Your Firebase Configuration

1. In Firebase Console, click the gear icon (⚙️) > "Project settings"
2. Scroll down to "Your apps" section
3. Click the web icon (</>) to add a web app
4. Name it (e.g., "LetMeExplain Web")
5. Click "Register app"
6. Copy the firebaseConfig object shown
7. Create a `.env` file in your project root
8. Add your values to `.env` (use `.env.example` as template)

## Step 5: Initialize Collections (Optional)

You can either:
- **Option A:** Let the app create collections automatically on first use
- **Option B:** Manually create collections in Firestore Console:
  1. Go to Firestore Database
  2. Click "Start collection"
  3. Create: `businesses`, `feedback`, `contactInfo`, `users`

## Step 6: Deploy Security Rules (After Testing)

Once the app works, add Firestore Security Rules:
1. In Firestore Console, click "Rules" tab
2. Replace rules with the production rules (provided separately)
3. Click "Publish"

## Step 7: Migrate Mock Data (Optional)

If you want to import your mock businesses:
1. Go to Firestore Console
2. Click "Start collection" > `businesses`
3. Manually add each business from constants.ts
4. Assign yourself as the `ownerId` for testing
