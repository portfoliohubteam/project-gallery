// Firebase configuration - Replace with your project config
const firebaseConfig = {
  apiKey: "AIzaSyDe4ZeQ9gsCTg6EGZtwxP6RcXPT1tXxNvM",
  authDomain: "project-gellary.firebaseapp.com",
  projectId: "project-gellary",
  storageBucket: "project-gellary.appspot.com",
  messagingSenderId: "1007641749789",
  appId: "1:1007641749789:web:41901992a57ded2699d9f4",
  measurementId: "G-QC28EHS6K0"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase Authentication and Firestore
const auth = firebase.auth();
const db = firebase.firestore();