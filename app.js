
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
    collection,
    addDoc,
    deleteDoc,
    doc,
    updateDoc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// HTML elements
const ticketForm = document.getElementById("ticketForm");
const ticketList = document.getElementById("ticketList");

const totalTickets = document.getElementById("totalTickets");
const openTickets = document.getElementById("openTickets");
const progressTickets = document.getElementById("progressTickets");
const resolvedTickets = document.getElementById("resolvedTickets");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");

const logoutButton = document.getElementById("logoutButton");

let tickets = [];
let unsubscribeTickets = null;

// Require login before showing the tracker
document.body.style.display = "none";

onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.replace("login.html");
        return;
    }

    document.body.style.display = "";

    // Listen for shared online tickets
    if (!unsubscribeTickets) {
        loadTickets();
    }
});

// Logout
logoutButton.addEventListener("click", async () => {
    try {
        if (unsubscribeTickets) {
            unsubscribeTickets();
            unsubscribeTickets = null;
        }

        await signOut(auth);
        window.location.replace("login.html");
    } catch (error) {
        alert("Logout failed: " + error.message);
    }
});

// Load tickets from Firestore
function loadTickets() {
    const ticketsQuery = query(
        collection(db, "tickets"),
        orderBy("createdAt", "desc")
    );

    unsubscribeTickets = onSnapshot(
        ticketsQuery,
        (snapshot) => {
            tickets = snapshot.docs.map(document => ({
                id: document.id,
                ...document.data()
            }));

            displayTickets();
            updateDashboard();
        },
        (error) => {
            console.error("Firestore error:", error);
            ticketList.textContent =
                "Unable to load tickets: " + error.message;
        }
    );
}

// Add ticket
ticketForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const problem = document.getElementById("problem").value.trim();
    const priority = document.getElementById("priority").value;

    if (!name || !problem) {
        alert("Please complete all fields.");
        return;
    }

    const submitButton = ticketForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    try {
        await addDoc(collection(db, "tickets"), {
            name,
            problem,
            priority,
            status: "Open",
            createdAt: serverTimestamp(),
            userId: auth.currentUser.uid
        });

        ticketForm.reset();

    } catch (error) {
        alert("Unable to save ticket: " + error.message);
    } finally {
        submitButton.disabled = false;
    }
});

// Display tickets
function displayTickets() {
    ticketList.innerHTML = "";

    const search = searchInput.value.toLowerCase();
    const selectedStatus = statusFilter.value;
    const selectedPriority = priorityFilter.value;

    const filteredTickets = tickets.filter(ticket => {
        const matchesSearch =
            ticket.name.toLowerCase().includes(search) ||
            ticket.problem.toLowerCase().includes(search);

        const matchesStatus =
            selectedStatus === "All" ||
            ticket.status === selectedStatus;

        const matchesPriority =
            selectedPriority === "All" ||
            ticket.priority === selectedPriority;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    if (filteredTickets.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = "No tickets found.";
        ticketList.appendChild(empty);
        return;
    }

    filteredTickets.forEach(ticket => {
        const card = document.createElement("div");
        card.className = "ticket-card";

        const heading = document.createElement("h3");
        heading.textContent = "Ticket #" + ticket.id.slice(0, 8);

        const name = document.createElement("p");
        name.textContent = "User: " + ticket.name;

        const problem = document.createElement("p");
        problem.textContent = "Problem: " + ticket.problem;

        const priority = document.createElement("p");
        priority.textContent = "Priority: " + ticket.priority;

        const date = document.createElement("p");

        if (ticket.createdAt) {
            date.textContent =
                "Date: " + ticket.createdAt.toDate().toLocaleString();
        } else {
            date.textContent = "Date: Saving...";
        }

        const statusLabel = document.createElement("label");
        statusLabel.textContent = "Ticket Status";

        const statusSelect = document.createElement("select");

        ["Open", "In Progress", "Resolved"].forEach(status => {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            statusSelect.appendChild(option);
        });

        statusSelect.value = ticket.status;

        statusSelect.addEventListener("change", async () => {
            try {
                await updateDoc(doc(db, "tickets", ticket.id), {
                    status: statusSelect.value
                });
            } catch (error) {
                alert("Unable to update ticket: " + error.message);
            }
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async () => {
            if (!confirm("Are you sure you want to delete this ticket?")) {
                return;
            }

            try {
                await deleteDoc(doc(db, "tickets", ticket.id));
            } catch (error) {
                alert("Unable to delete ticket: " + error.message);
            }
        });

        card.append(
            heading,
            name,
            problem,
            priority,
            date,
            statusLabel,
            statusSelect,
            deleteButton
        );

        ticketList.appendChild(card);
    });
}

// Dashboard statistics
function updateDashboard() {
    totalTickets.textContent = tickets.length;

    openTickets.textContent =
        tickets.filter(t => t.status === "Open").length;

    progressTickets.textContent =
        tickets.filter(t => t.status === "In Progress").length;

    resolvedTickets.textContent =
        tickets.filter(t => t.status === "Resolved").length;
}

// Search and filters
searchInput.addEventListener("input", displayTickets);
statusFilter.addEventListener("change", displayTickets);
priorityFilter.addEventListener("change", displayTickets);
