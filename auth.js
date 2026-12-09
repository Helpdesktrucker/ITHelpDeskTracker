
import { auth } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const authForm = document.getElementById("authForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const message = document.getElementById("message");

let action = "login";

// Check whether the user is already logged in
onAuthStateChanged(auth, (user) => {
    if (user) {
        window.location.href = "index.html";
    }
});

// Login button
document.getElementById("loginButton").addEventListener("click", () => {
    action = "login";
});

// Registration button
document.getElementById("registerButton").addEventListener("click", () => {
    action = "register";
});

authForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    message.textContent = "Please wait...";

    try {
        if (action === "register") {
            await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            message.textContent = "Account created successfully!";
        } else {
            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            message.textContent = "Login successful!";
        }

        window.location.href = "index.html";

    } catch (error) {
        message.textContent = error.message;
    }
});
