// API Base URL - Change this if your port is different
const API_URL = 'http://localhost:8081/events';

// DOM Elements
const eventForm = document.getElementById('eventForm');
const eventIdInput = document.getElementById('eventId');
const eventNameInput = document.getElementById('eventName');
const eventDateInput = document.getElementById('eventDate');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const clearBtn = document.getElementById('clearBtn');
const refreshBtn = document.getElementById('refreshBtn');
const searchInput = document.getElementById('searchInput');
const eventsTableBody = document.getElementById('eventsTableBody');
const emptyState = document.getElementById('emptyState');
const totalEventsSpan = document.getElementById('totalEvents');

// Current date for date input
eventDateInput.valueAsDate = new Date();

// Load all events when page loads
document.addEventListener('DOMContentLoaded', loadEvents);

// Form submit handler
eventForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const eventData = {
        eventName: eventNameInput.value.trim(),
        eventDate: eventDateInput.value
    };

    const eventId = eventIdInput.value;

    try {
        if (eventId) {
            // Update existing event
            await updateEvent(eventId, eventData);
            showNotification('Event updated successfully!', 'success');
        } else {
            // Create new event
            await createEvent(eventData);
            showNotification('Event created successfully!', 'success');
        }

        resetForm();
        loadEvents();
    } catch (error) {
        showNotification('Error saving event!', 'error');
        console.error('Error:', error);
    }
});

// Cancel edit handler
cancelBtn.addEventListener('click', resetForm);

// Clear form handler
clearBtn.addEventListener('click', resetForm);

// Refresh button handler
refreshBtn.addEventListener('click', loadEvents);

// Search input handler
searchInput.addEventListener('input', loadEvents);

// Function to load all events
async function loadEvents() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch events');

        const events = await response.json();
        const searchTerm = searchInput.value.toLowerCase();

        // Filter events based on search term
        const filteredEvents = events.filter(event =>
            event.eventName.toLowerCase().includes(searchTerm) ||
            event.eventDate.toLowerCase().includes(searchTerm) ||
            event.id.toString().includes(searchTerm)
        );

        displayEvents(filteredEvents);
        updateStats(filteredEvents.length);

    } catch (error) {
        showNotification('Error loading events!', 'error');
        console.error('Error:', error);
        displayEvents([]);
    }
}

// Function to display events in table
function displayEvents(events) {
    if (events.length === 0) {
        eventsTableBody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    const tableRows = events.map(event => `
        <tr>
            <td><strong>#${event.id}</strong></td>
            <td>${escapeHtml(event.eventName)}</td>
            <td>
                <span class="date-badge">
                    ${formatDate(event.eventDate)}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-edit" onclick="editEvent(${event.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger" onclick="deleteEvent(${event.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </td>
        </tr>
    `).join('');

    eventsTableBody.innerHTML = tableRows;
}

// Function to create a new event
async function createEvent(eventData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData)
    });

    if (!response.ok) throw new Error('Failed to create event');
    return await response.json();
}

// Function to update an event
async function updateEvent(id, eventData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData)
    });

    if (!response.ok) throw new Error('Failed to update event');
    return await response.json();
}

// Function to edit an event
async function editEvent(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Failed to fetch event');

        const event = await response.json();

        // Fill form with event data
        eventIdInput.value = event.id;
        eventNameInput.value = event.eventName;
        eventDateInput.value = event.eventDate;

        // Change button text and show cancel button
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Event';
        cancelBtn.style.display = 'inline-flex';

        // Scroll to form
        eventNameInput.focus();

    } catch (error) {
        showNotification('Error loading event for edit!', 'error');
        console.error('Error:', error);
    }
}

// Function to delete an event
async function deleteEvent(id) {
    if (!confirm('Are you sure you want to delete this event?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete event');

        showNotification('Event deleted successfully!', 'success');
        loadEvents();

    } catch (error) {
        showNotification('Error deleting event!', 'error');
        console.error('Error:', error);
    }
}

// Function to reset form
function resetForm() {
    eventForm.reset();
    eventIdInput.value = '';
    eventDateInput.valueAsDate = new Date();
    submitBtn.innerHTML = '<i class="fas fa-save"></i> Add Event';
    cancelBtn.style.display = 'none';
}

// Function to update statistics
function updateStats(count) {
    totalEventsSpan.textContent = count;
}

// Function to format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Function to show notification
function showNotification(message, type) {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;

    // Add styles for notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 10px;
        color: white;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
    `;

    // Set background color based on type
    notification.style.background = type === 'success' ? '#10b981' : '#ef4444';

    // Add to body
    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);

    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

// Function to escape HTML (security)
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Auto-refresh events every 30 seconds
setInterval(loadEvents, 30000);