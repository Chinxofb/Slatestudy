# Firestore Security Rules

You need to update your Firestore security rules to allow the app to work. Follow these steps:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click **Firestore Database** (left sidebar)
4. Click the **Rules** tab
5. Replace the rules with this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Users can only read/write their own subjects
    match /users/{userId}/subjects/{subjectId} {
      allow read, write, delete: if request.auth != null && request.auth.uid == userId;
    }
    
    // Users can only read/write their own notes
    match /users/{userId}/subjects/{subjectId}/notes/{noteId} {
      allow read, write, delete: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

6. Click **Publish**

After updating the rules, refresh your app and try signing in again!

## Why this is needed:
- Firestore requires security rules to define who can access what data
- The app stores all data under `users/{userId}/` to keep each user's data private
- These rules ensure users can only access their own data
