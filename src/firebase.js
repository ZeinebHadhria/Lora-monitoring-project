import { initializeApp } from 'firebase/app';
import { getAnalytics } from "firebase/analytics";
import { getAuth } from 'firebase/auth';
import { getDatabase } from "firebase/database";

// REMPLACEZ AVEC VOS PROPRES CLÉS DE FIREBASE
const firebaseConfig = {
  apiKey: "AIzaSyA9ihYGbPFNlKXlV40irSCxIOqRNFKc0PM",
  authDomain: "lora-monitoring-76f53.firebaseapp.com",
  projectId: "lora-monitoring-76f53",
  storageBucket: "lora-monitoring-76f53.firebasestorage.app",
  messagingSenderId: "799598761374",
  appId: "1:799598761374:web:8072f965035567f4dff28f",
  measurementId: "G-5BC3DD7T5R",
  databaseURL: "https://lora-monitoring-76f53-default-rtdb.firebaseio.com"
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getDatabase(app);