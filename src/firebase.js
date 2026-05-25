import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCjsXRdp0PQ-CbwcXna9OaHeKJXfI6kKsQ",
  authDomain: "codealpha-taskmanager.firebaseapp.com",
  projectId: "codealpha-taskmanager",
  storageBucket: "codealpha-taskmanager.firebasestorage.app",
  messagingSenderId: "189100281013",
  appId: "1:189100281013:web:40d7ea8a414e7cb69c82fc",
  databaseURL: "https://codealpha-taskmanager-default-rtdb.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);