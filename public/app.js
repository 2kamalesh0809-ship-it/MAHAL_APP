const bookingForm = document.getElementById('bookingForm');
const checkDateInput = document.getElementById('checkDate');
const checkBtn = document.getElementById('checkBtn');

// View elements
const filterHall = document.getElementById('filterHall');
const searchInput = document.getElementById('searchInput');
const bookingsDisplay = document.getElementById('bookingsDisplay');
const noDataList = document.getElementById('noDataList');
const checkResultList = document.getElementById('checkResultList');

// Modal elements
const confirmModal = document.getElementById('confirmModal');
const confHall = document.getElementById('confHall');
const confDate = document.getElementById('confDate');
const confName = document.getElementById('confName');
const confirmSave = document.getElementById('confirmSave');
const cancelSave = document.getElementById('cancelSave');


let allBookingsCache = [];
let pendingBookingData = null;

// View Management
function showView(viewId) {
    document.querySelectorAll('.view').forEach(view => view.classList.add('hidden'));
    const target = document.getElementById(viewId);
    if (target) target.classList.remove('hidden');
    
    if (viewId === 'listView') {
        if (filterHall) filterHall.value = '';
        if (searchInput) searchInput.value = '';
        if (bookingsDisplay) bookingsDisplay.innerHTML = '';
        if (noDataList) noDataList.classList.add('hidden');
    }
}

// Search & Filter Logic
async function fetchAndRenderBookings() {
    const hall = filterHall.value;
    const query = searchInput.value.toLowerCase().trim();
    
    if (!hall) {
        bookingsDisplay.innerHTML = '';
        noDataList.classList.add('hidden');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/bookings`);
        allBookingsCache = await response.json();
        
        let filtered = allBookingsCache.filter(b => b.hall === hall);
        
        if (query) {
            filtered = filtered.filter(b => 
                b.name.toLowerCase().includes(query) || 
                b.date.includes(query)
            );
        }

        renderBookingList(filtered);
    } catch (err) {
        console.error('Error fetching bookings:', err);
    }
}

function renderBookingList(bookings) {
    bookingsDisplay.innerHTML = '';
    
    if (bookings.length === 0) {
        noDataList.classList.remove('hidden');
    } else {
        noDataList.classList.add('hidden');
        bookings.sort((a, b) => new Date(a.date) - new Date(b.date));
        
        bookings.forEach(booking => {
            const div = document.createElement('div');
            div.className = 'booking-item';
            
            const dateStr = new Date(booking.date).toLocaleDateString('en-GB', {
                day: '2-digit', month: 'short', year: 'numeric'
            });

            div.innerHTML = `
                <div class="booking-info">
                    <span class="booking-date">${dateStr}</span> - 
                    <span class="booking-name">${booking.name}</span>
                </div>
                <button class="btn-delete" onclick="deleteBooking(${booking.id})">Delete</button>
            `;
            bookingsDisplay.appendChild(div);
        });
    }
}

async function deleteBooking(id) {
    if (!confirm('Are you sure you want to delete this booking?')) return;

    try {
        const response = await fetch(`${API_URL}/bookings/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Booking Deleted');
            fetchAndRenderBookings(); // Refresh the list
        } else {
            const error = await response.json();
            alert(`Error: ${error.error}`);
        }
    } catch (err) {
        console.error('Delete error:', err);
        alert('Server unreachable');
    }
}

// Expose to window for inline onclick
window.deleteBooking = deleteBooking;

filterHall?.addEventListener('change', fetchAndRenderBookings);
searchInput?.addEventListener('input', fetchAndRenderBookings);

// Booking Form & Modal Logic
bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    pendingBookingData = {
        hall: document.getElementById('hall').value,
        date: document.getElementById('date').value,
        name: document.getElementById('name').value
    };

    confHall.textContent = pendingBookingData.hall;
    confDate.textContent = pendingBookingData.date;
    confName.textContent = pendingBookingData.name;
    
    confirmModal.classList.remove('hidden');
});

cancelSave?.addEventListener('click', () => {
    confirmModal.classList.add('hidden');
    pendingBookingData = null;
});

confirmSave?.addEventListener('click', async () => {
    if (!pendingBookingData) return;

    try {
        const response = await fetch(`${API_URL}/bookings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pendingBookingData)
        });

        if (response.ok) {
            alert('Booking Saved');
            bookingForm.reset();
            confirmModal.classList.add('hidden');
            showView('homeScreen');
        } else if (response.status === 409) {
            alert('Already Booked');
            confirmModal.classList.add('hidden');
        } else {
            const error = await response.json();
            alert(`Error: ${error.error}`);
        }
    } catch (err) {
        console.error('Save error:', err);
        alert('Server connection error. Check your network.');
    } finally {
        pendingBookingData = null;
    }
});

// Multi-hall Availability
async function checkAllHallsAvailability() {
    const date = checkDateInput.value;
    if (!date) {
        alert('Please select a date');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/bookings`);
        const bookings = await response.json();
        const bookedHalls = bookings.filter(b => b.date === date).map(b => b.hall);
        
        checkResultList.innerHTML = '';
        HALLS.forEach(hall => {
            const isBooked = bookedHalls.includes(hall);
            const div = document.createElement('div');
            div.className = 'availability-item';
            div.innerHTML = `
                <span>${hall}</span>
                <span class="status-label ${isBooked ? 'status-booked' : 'status-available'}">
                    ${isBooked ? 'Booked' : 'Available'}
                </span>
            `;
            checkResultList.appendChild(div);
        });
    } catch (err) {
        console.error('Check error:', err);
    }
}

checkBtn?.addEventListener('click', checkAllHallsAvailability);
checkDateInput?.addEventListener('change', () => {
    if (checkResultList) checkResultList.innerHTML = '';
});

// Global View Switcher
window.showView = showView;
showView('homeScreen');
