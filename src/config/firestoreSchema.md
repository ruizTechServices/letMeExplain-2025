# LetMeExplain Firestore Database Schema

This document defines the Firestore collections and document structure.

## Collections

### 1. businesses/
Stores all registered businesses.

**Document ID:** Auto-generated or custom (e.g., "biz123")

**Fields:**
- `name` (string) - Business name (e.g., "Pizza Palace")
- `logo` (string) - URL to business logo image
- `ownerId` (string) - Firebase Auth UID of the business owner
- `createdAt` (timestamp) - When business was created
- `qrCodeUrl` (string, optional) - Generated QR code URL

**Example Document:**
```
businesses/biz123
{
  name: "Pizza Palace",
  logo: "https://example.com/logo.jpg",
  ownerId: "user123abc",
  createdAt: Timestamp(2025-11-04),
  qrCodeUrl: "https://api.qrserver.com/..."
}
```

**Security:**
- Read: Anyone (public)
- Create: Authenticated users only
- Update/Delete: Only the owner (ownerId == auth.uid)


### 2. feedback/
Stores all customer feedback submissions.

**Document ID:** Auto-generated

**Fields:**
- `businessId` (string) - ID of the business this feedback is for
- `rawComment` (string) - Original customer feedback
- `aiSuggestions` (array of strings) - AI-generated constructive suggestions
- `selectedSuggestion` (string) - Which suggestion customer chose
- `createdAt` (timestamp) - When feedback was submitted
- `status` (string) - "pending", "completed", etc.

**Example Document:**
```
feedback/feedback789
{
  businessId: "biz123",
  rawComment: "The pizza was terrible!",
  aiSuggestions: [
    "The pizza quality could be improved...",
    "Consider reviewing cooking times...",
    "Customer satisfaction might increase..."
  ],
  selectedSuggestion: "The pizza quality could be improved...",
  createdAt: Timestamp(2025-11-04),
  status: "completed"
}
```

**Security:**
- Create: Anyone (public feedback submission)
- Read: Only business owners can read feedback for their businesses
- Update/Delete: Not allowed


### 3. contactInfo/
Stores customer contact information (optional).

**Document ID:** Auto-generated

**Fields:**
- `feedbackId` (string) - Reference to related feedback document
- `businessId` (string) - ID of business (for easier owner queries)
- `email` (string, optional) - Customer email
- `phone` (string, optional) - Customer phone
- `createdAt` (timestamp) - When contact info was submitted

**Example Document:**
```
contactInfo/contact456
{
  feedbackId: "feedback789",
  businessId: "biz123",
  email: "john.doe@example.com",
  phone: "555-1234",
  createdAt: Timestamp(2025-11-04)
}
```

**Security:**
- Create: Anyone (public)
- Read: Only business owners can read contact info for their businesses
- Update/Delete: Not allowed


### 4. users/
Stores user profile metadata (Firebase Auth handles actual authentication).

**Document ID:** Firebase Auth UID

**Fields:**
- `email` (string) - User email
- `displayName` (string, optional) - User display name
- `businessIds` (array of strings) - List of business IDs this user owns
- `createdAt` (timestamp) - When account was created

**Example Document:**
```
users/user123abc
{
  email: "owner@example.com",
  displayName: "John Owner",
  businessIds: ["biz123", "biz456"],
  createdAt: Timestamp(2025-11-04)
}
```

**Security:**
- Read/Write: Only the user themselves (userId == auth.uid)


## Indexes Required

For efficient queries:
1. `feedback` collection: Index on `businessId` (ascending)
2. `contactInfo` collection: Index on `businessId` (ascending)
3. `businesses` collection: Index on `ownerId` (ascending)

These will be created automatically by Firestore on first query or can be added manually.


## Migration from Mock Data

Current mock businesses in constants.ts will need to be:
1. Added to Firestore manually via Firebase Console, OR
2. Imported via a one-time data migration script

Each mock business needs an `ownerId` field assigned.
