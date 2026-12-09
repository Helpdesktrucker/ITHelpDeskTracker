
// Get HTML elements
const ticketForm = document.getElementById("ticketForm");
const ticketList = document.getElementById("ticketList");

const totalTickets = document.getElementById("totalTickets");
const openTickets = document.getElementById("openTickets");
const progressTickets = document.getElementById("progressTickets");
const resolvedTickets = document.getElementById("resolvedTickets");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");

// Load saved tickets from browser storage
let tickets = JSON.parse(localStorage.getItem("helpDeskTickets")) || [];

// Save tickets
function saveTickets() {
    localStorage.setItem("helpDeskTickets", JSON.stringify(tickets));
}

// Add new ticket
ticketForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const problem = document.getElementById("problem").value.trim();
    const priority = document.getElementById("priority").value;

    if (!name || !problem) {
        alert("Please complete all fields.");
        return;
    }

    const ticket = {
        id: Date.now(),
        name: name,
        problem: problem,
        priority: priority,
        status: "Open",
        date: new Date().toLocaleString()
    };

    tickets.unshift(ticket);

    saveTickets();
    displayTickets();
    ticketForm.reset();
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
        ticketList.innerHTML =
            '<p class="empty-message">No tickets found.</p>';
    }

    filteredTickets.forEach(ticket => {
        const card = document.createElement("div");
        card.className = "ticket-card";

        const heading = document.createElement("h3");
        heading.textContent = "Ticket #" + ticket.id;

        const name = document.createElement("p");
        name.textContent = "User: " + ticket.name;

        const problem = document.createElement("p");
        problem.textContent = "Problem: " + ticket.problem;

        const priority = document.createElement("p");
        priority.textContent = "Priority: " + ticket.priority;

        const date = document.createElement("p");
        date.textContent = "Date: " + ticket.date;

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

        statusSelect.addEventListener("change", function() {
            ticket.status = statusSelect.value;
            saveTickets();
            displayTickets();
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            if (confirm("Are you sure you want to delete this ticket?")) {
                tickets = tickets.filter(item => item.id !== ticket.id);
                saveTickets();
                displayTickets();
            }
        });

        card.appendChild(heading);
        card.appendChild(name);
        card.appendChild(problem);
        card.appendChild(priority);
        card.appendChild(date);
        card.appendChild(statusLabel);
        card.appendChild(statusSelect);
        card.appendChild(deleteButton);

        ticketList.appendChild(card);
    });

    updateDashboard();
}

// Update dashboard statistics
function updateDashboard() {
    totalTickets.textContent = tickets.length;

    openTickets.textContent =
        tickets.filter(ticket => ticket.status === "Open").length;

    progressTickets.textContent =
        tickets.filter(ticket => ticket.status === "In Progress").length;

    resolvedTickets.textContent =
        tickets.filter(ticket => ticket.status === "Resolved").length;
}

// Search and filter events
searchInput.addEventListener("input", displayTickets);
statusFilter.addEventListener("change", displayTickets);
priorityFilter.addEventListener("change", displayTickets);

// Initial display
displayTickets();
