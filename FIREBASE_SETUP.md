# Firebase Setup Guide for SolarBangla

This guide will walk you through the **final steps** to enable Firebase in your SolarBangla application.

## ✅ What's Already Done

I've already completed the following for you:

- ✅ Installed Firebase SDK
- ✅ Created Firebase configuration file with your credentials
- ✅ Built all Firebase services (auth, database, vendors, quotes, projects)
- ✅ Created Firestore security rules
- ✅ Updated TypeScript types

## 🔧 What You Need to Do (5 Minutes)

### Step 1: Enable Authentication in Firebase Console

1. Go to **https://console.firebase.google.com/**
2. Click on your **"solar-bangla"** project
3. In the left sidebar, click **"Authentication"**
4. Click **"Get started"** button
5. Enable **Email/Password**:
   - Click on **"Email/Password"**
   - Toggle **"Enable"** to ON
   - Click **"Save"**
6. Enable **Google Sign-In**:
   - Click on **"Google"**
   - Toggle **"Enable"** to ON
   - Select your project support email
   - Click **"Save"**

### Step 2: Enable Firestore Database

1. In the left sidebar, click **"Firestore Database"**
2. Click **"Create database"** button
3. Select **"Start in production mode"** (we'll add our custom rules)
4. Choose location: **asia-south1** (Mumbai - closest to Bangladesh)
5. Click **"Enable"**

### Step 3: Deploy Security Rules

1. Once Firestore is created, click on the **"Rules"** tab
2. **Delete all the existing rules** in the editor
3. Open the file `firestore.rules` in your project
4. **Copy ALL the content** from `firestore.rules`
5. **Paste it** into the Firebase Console rules editor
6. Click **"Publish"** button

### Step 4: Create Indexes (Optional but Recommended)

1. In Firestore, click on the **"Indexes"** tab
2. Click **"Add index"** for each of these:

   **For Vendors:**
   - Collection: `vendors`
   - Fields: `status` (Ascending), `rating.average` (Descending)
   - Click "Create"

   **For Quotes:**
   - Collection: `quotes`
   - Fields: `userId` (Ascending), `timestamp` (Descending)
   - Click "Create"

   *(Or you can skip this - Firebase will auto-create indexes when needed)*

### Step 5: Create Your First Admin User

Since you need an admin to manage the system, let's create one:

1. Run your app: `npm run dev`
2. Go to the **Register** page
3. Create an account with your email
4. After registration, go to **Firebase Console → Firestore Database**
5. Find the **"users"** collection
6. Click on your user document (it will have your UID)
7. Click **"Edit"** (pencil icon)
8. Find the **"role"** field
9. Change the value from `"USER"` to `"ADMIN"`
10. Click **"Update"**
11. Refresh your app - you should now have admin access!

## 🎉 That's It!

Your Firebase integration is now complete! Here's what you can do:

### Test Authentication
- ✅ Register new users
- ✅ Login with email/password
- ✅ Login with Google
- ✅ Logout

### Test Database
- ✅ Save solar calculations
- ✅ Create quote requests
- ✅ Add vendors (as admin)
- ✅ View user dashboard

## 📁 Project Structure

```
solarbangla/
├── config/
│   └── firebase.config.ts          # Firebase initialization
├── services/
│   └── firebase/
│       ├── auth.service.ts         # Authentication
│       ├── user.service.ts         # User management
│       ├── vendor.service.ts       # Vendor management
│       ├── quote.service.ts        # Quote requests
│       ├── project.service.ts      # Project tracking
│       ├── service.service.ts      # Service management
│       └── index.ts                # Export all services
├── firestore.rules                 # Security rules
└── firestore.indexes.json          # Index configuration
```

## 🔒 Security

Your data is protected by Firestore security rules:
- Users can only access their own data
- Admins can access all data
- Vendors are publicly readable (for marketplace)
- Quotes are private to user and vendor

## 🆘 Troubleshooting

### "Permission denied" errors
- Make sure you've deployed the security rules (Step 3)
- Make sure you're logged in
- Check that your user role is correct in Firestore

### "Missing index" errors
- Firebase will show a link to create the index automatically
- Click the link and wait for the index to build (~2 minutes)

### Authentication not working
- Make sure you enabled Email/Password and Google in Firebase Console
- Check browser console for error messages

## 📚 Next Steps

Now that Firebase is set up, you can:
1. Start using the app and create real data
2. Invite vendors to register
3. Test the quote request flow
4. Add more features as needed

---

**Need help?** Check the Firebase Console for detailed error messages, or let me know what's not working!
