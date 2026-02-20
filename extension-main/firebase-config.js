// Replace all placeholder values with your Firebase project config
const firebaseConfig = {
  apiKey: "AIzaSyDyCCJr3lTj-0CLz1Rxe72w-fomsUY2TJs",
  authDomain: "trustlens-cd7cd.firebaseapp.com",
  projectId: "trustlens-cd7cd",
  storageBucket: "trustlens-cd7cd.firebasestorage.app",
  messagingSenderId: "336738944357",
  appId: "1:336738944357:web:605c92f9d6097e597e4d8c"
};

if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length === 0) {
  firebase.initializeApp(firebaseConfig);
}
