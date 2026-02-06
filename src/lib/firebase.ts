import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Lazy initialization to avoid SSR/build-time errors
let app: FirebaseApp | undefined;
let auth: Auth | undefined;

function getFirebaseApp(): FirebaseApp {
    if (typeof window === 'undefined') {
        // Return a mock during SSR/build - won't actually be used
        return {} as FirebaseApp;
    }
    if (!app) {
        if (!firebaseConfig.apiKey) {
            console.warn('Firebase API key not configured');
            return {} as FirebaseApp;
        }
        app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    }
    return app;
}

export function getFirebaseAuth(): Auth {
    if (typeof window === 'undefined') {
        return {} as Auth;
    }
    if (!auth) {
        const firebaseApp = getFirebaseApp();
        if (firebaseApp && Object.keys(firebaseApp).length > 0) {
            auth = getAuth(firebaseApp);
        }
    }
    return auth as Auth;
}

// For backward compatibility - lazy getter
export { getFirebaseAuth as auth };
