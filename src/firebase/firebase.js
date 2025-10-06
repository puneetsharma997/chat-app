import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCpUWlriI-kPcqRO7c8jIPolsphPj7-Rog",
  authDomain: "chat-app-5c000.firebaseapp.com",
  projectId: "chat-app-5c000",
  storageBucket: "chat-app-5c000.appspot.com",
  messagingSenderId: "449174721214",
  appId: "1:449174721214:web:4e9717fa7c2d1711b004ef"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth();
export const storage = getStorage();
export const db = getFirestore();