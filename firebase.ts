// Ensure we are using the modular Firebase SDK (v9+)
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyANhpGC3Gl21Wi1gawn2v9G6GI3rVyddgs",
  authDomain: "ices-lucky-wheel.firebaseapp.com",
  projectId: "ices-lucky-wheel",
  storageBucket: "ices-lucky-wheel.firebasestorage.app",
  messagingSenderId: "426656883392",
  appId: "1:426656883392:web:15789e5e68eb2451520325",
  measurementId: "G-HC1BWCW9G7"
};

// Initialize Firebase app instance
const app = initializeApp(firebaseConfig);
// Initialize Firestore and export the database for use in components
export const db = getFirestore(app);