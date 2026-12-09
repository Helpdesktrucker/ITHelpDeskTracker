
import { initializeApp } from
    "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBBi3Ld0Kc7TGs1gOHPvjIPQwsNtJ0zP4s",
    authDomain: "it-help-desk-tracker.firebaseapp.com",
    projectId: "it-help-desk-tracker",
    storageBucket: "it-help-desk-tracker.firebasestorage.app",
    messagingSenderId: "967359741459",
    appId: "1:967359741459:web:25a0c3ed0b3d09559249e6",
    measurementId: "G-FCCBMEH8KG"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
