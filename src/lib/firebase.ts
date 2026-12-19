import { initializeApp, getApps, FirebaseApp } from 'firebase/app'
import { getAuth, Auth, browserLocalPersistence, setPersistence, indexedDBLocalPersistence } from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
}

/** True only when every required Firebase env var is present. */
export const firebaseConfigured: boolean = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId &&
  firebaseConfig.storageBucket && firebaseConfig.messagingSenderId && firebaseConfig.appId,
)

let app: FirebaseApp | null = null
let auth: Auth | null = null

if (firebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig as Record<string, string>)
  auth = getAuth(app)
  // Persist the Firebase session locally so users stay signed in across refreshes.
  setPersistence(auth, browserLocalPersistence)
    .catch(() => {
      // Fall back to IndexedDB persistence if localStorage is unavailable.
      setPersistence(auth!, indexedDBLocalPersistence).catch(() => { /* non-fatal */ })
    })
}

export { app, auth }
