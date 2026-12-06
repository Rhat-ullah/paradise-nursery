import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAUsykO5i5yb8wLLBAnuAAIvyxPTY3sJlQ",
  authDomain: "paradise-nursery-89c84.firebaseapp.com",
  projectId: "paradise-nursery-89c84",
  storageBucket: "paradise-nursery-89c84.firebasestorage.app",
  messagingSenderId: "281804107230",
  appId: "1:281804107230:web:aa33eb8fccfc4d0219c14f",
  measurementId: "G-881KYL1Y1L"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);