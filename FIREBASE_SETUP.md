# Firebase Setup Guide

This application requires a Firebase project to be configured. Follow these steps to set up Firebase:

## 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the prompts to create your project

## 2. Enable Authentication

1. In your Firebase project, click on "Authentication" in the left sidebar
2. Click "Get started"
3. Click on the "Sign-in method" tab
4. Enable "Email/Password" provider:
   - Click on "Email/Password"
   - Toggle "Enable" to ON
   - Click "Save"

## 3. Create a Web App

1. In your Firebase project overview, click the Web icon (`</>`) to add a web app
2. Register your app with a nickname (e.g., "StudyAI Web")
3. You'll receive your Firebase configuration - note these values:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`

## 4. Set Up Firestore Database

1. Click on "Firestore Database" in the left sidebar
2. Click "Create database"
3. Choose "Start in production mode" (we'll add security rules later)
4. Select a location closest to your users
5. Click "Enable"

### Security Rules (Recommended)

Once Firestore is created, update the security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Users can only read/write their own subjects
    match /subjects/{subjectId} {
      allow read, write: if request.auth != null && 
                           resource.data.userId == request.auth.uid;
    }
    
    // Users can only read/write their own notes
    match /notes/{noteId} {
      allow read, write: if request.auth != null && 
                           resource.data.userId == request.auth.uid;
    }
  }
}
```

## 5. Set Up Firebase Storage

1. Click on "Storage" in the left sidebar
2. Click "Get started"
3. Choose "Start in production mode"
4. Click "Next" and then "Done"

### Storage Rules (Recommended)

Update the storage security rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /users/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 6. Configure Environment Variables in Replit

The following secrets should already be configured in your Replit project:

- `VITE_FIREBASE_API_KEY` - Your Firebase API key
- `VITE_FIREBASE_PROJECT_ID` - Your Firebase project ID
- `VITE_FIREBASE_APP_ID` - Your Firebase app ID

If they're not set or need updating, go to the Secrets tab in Replit and add/update them.

## 7. Verify Configuration

1. Restart your Replit application
2. Try signing up with a test account
3. Check Firebase Console > Authentication to see if the user was created
4. Check Firestore to verify data is being saved

## Troubleshooting

### "auth/configuration-not-found" Error

This means Email/Password authentication is not enabled in Firebase Console. Go back to Step 2 and enable it.

### "permission-denied" Errors

Check your Firestore and Storage security rules. For development, you can temporarily use:

```javascript
// TEMPORARY - For development only!
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Data Not Saving

1. Check browser console for errors
2. Verify Firestore is enabled
3. Check security rules
4. Ensure user is authenticated

## Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Cloud Firestore](https://firebase.google.com/docs/firestore)
- [Cloud Storage](https://firebase.google.com/docs/storage)
