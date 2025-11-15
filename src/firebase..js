// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC1Mt51hDToyjzljoo5_TiSCkJ1GQnn5uI",
  authDomain: "to-do-list-4d063.firebaseapp.com",
  projectId: "to-do-list-4d063",
  storageBucket: "to-do-list-4d063.firebasestorage.app",
  messagingSenderId: "800127530316",
  appId: "1:800127530316:web:2087c5cabd008ebd488be9",
  measurementId: "G-1FLT0TP3BB",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);
