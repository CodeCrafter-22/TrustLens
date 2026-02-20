import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyDyCCJr3lTj-0CLz1Rxe72w-fomsUY2TJs",
    authDomain: "trustlens-cd7cd.firebaseapp.com",
    projectId: "trustlens-cd7cd",
    storageBucket: "trustlens-cd7cd.firebasestorage.app",
    messagingSenderId: "336738944357",
    appId: "1:336738944357:web:605c92f9d6097e597e4d8c"
  };
  

// Prevent re-initialization on hot reload
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();