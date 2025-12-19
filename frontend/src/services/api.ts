// src/services/api.ts

const API_URL = 'http://localhost:5000';

const handleResponse = async (response: Response) => {
    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(error.message || `API call failed: ${response.statusText}`);
    }
    // Handle cases where response might be empty
    const text = await response.text();
    return text ? JSON.parse(text) : {};
};

// --- Core GET Endpoints ---
export const getRooms = () => fetch(`${API_URL}/rooms`).then(handleResponse);

export const getCustomers = () => fetch(`${API_URL}/customers`).then(handleResponse);

export const checkRoomAvailability = (criteria: { checkIn: string, checkOut: string, guests: number }) =>
    fetch(`${API_URL}/rooms/availability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(criteria)
    }).then(handleResponse);
export const getBills = () => fetch(`${API_URL}/bills`).then(handleResponse);
export const getReviews = () => fetch(`${API_URL}/reviews`).then(handleResponse);
export const getServices = () => fetch(`${API_URL}/services`).then(handleResponse);

export const createService = (data: { name: string; category: string; description: string; price: number }) =>
    fetch(`${API_URL}/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    }).then(handleResponse);

export const updateService = (serviceId: string, data: { name?: string; category?: string; description?: string; price?: number }) =>
    fetch(`${API_URL}/services/${serviceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    }).then(handleResponse);

export const deleteService = (serviceId: string) =>
    fetch(`${API_URL}/services/${serviceId}`, {
        method: 'DELETE',
    }).then(handleResponse);

// --- Auth ---
export const getCustomer = (username: string, password: string) =>
    fetch(`${API_URL}/customer/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    }).then(handleResponse);

// --- Reservations ---
export const getReservations = (customerId?: string) => {
    const url = customerId ? `${API_URL}/reservations?customer_id=${customerId}` : `${API_URL}/reservations`;
    return fetch(url).then(handleResponse);
}

export const createReservation = (reservationData: any) =>
    fetch(`${API_URL}/reservations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reservationData)
    }).then(handleResponse);

export const modifyReservation = (reservationId: string, data: { checkIn: string, checkOut: string, guests: number }) =>
    fetch(`${API_URL}/reservations/${reservationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(handleResponse);

export const cancelReservation = (reservationId: string) =>
    fetch(`${API_URL}/reservations/${reservationId}/cancel`, {
        method: 'POST',
    }).then(handleResponse);

export const updateReservationStatus = (reservationId: string, status: string) =>
    fetch(`${API_URL}/reservations/${reservationId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
    }).then(handleResponse);

// --- Billing ---
export const createBill = (data: {
    reservation_id: string;
    customer_id: string;
    items?: { description: string; amount: number }[];
    tax?: number;
    discount?: number;
    advance_payment?: number;
}) =>
    fetch(`${API_URL}/bills`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    }).then(handleResponse);

export const addBillItem = (billId: string, item: { description: string, amount: number }) =>
    fetch(`${API_URL}/bills/${billId}/add_item`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
    }).then(handleResponse);

export const payBill = (billId: string) =>
    fetch(`${API_URL}/bills/${billId}/pay`, {
        method: 'POST',
    }).then(handleResponse);

// --- New Services ---
export const getLaundryRequests = () => fetch(`${API_URL}/laundry-requests`).then(handleResponse);
export const createLaundryRequest = (data: any) =>
    fetch(`${API_URL}/laundry-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(handleResponse);

export const getCarRentals = () => fetch(`${API_URL}/car-rentals`).then(handleResponse);
export const createCarRental = (data: any) =>
    fetch(`${API_URL}/car-rentals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(handleResponse);

// --- Reviews ---
export const createReview = (data: { customer_id: string; rating: number; comment: string; date?: string }) =>
    fetch(`${API_URL}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    }).then(handleResponse);

// --- Reports & Analytics ---
export const getOccupancyReport = (startDate: string, endDate: string) =>
    fetch(`${API_URL}/reports/occupancy?start_date=${startDate}&end_date=${endDate}`).then(handleResponse);

export const getRevenueReport = () => fetch(`${API_URL}/reports/revenue`).then(handleResponse);

export const getAverageRating = () => fetch(`${API_URL}/reviews/rating`).then(handleResponse);

// --- Staff Dashboards ---
export const getHousekeepingTasks = () => fetch(`${API_URL}/housekeeping-tasks`).then(handleResponse);
export const getFoodOrders = () => fetch(`${API_URL}/food-orders`).then(handleResponse);
export const getMaintenanceRequests = () => fetch(`${API_URL}/maintenance-requests`).then(handleResponse);

export const updateHousekeepingStatus = (taskId: string, status: string) =>
    fetch(`${API_URL}/housekeeping-tasks/${taskId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
    }).then(handleResponse);

export const updateFoodOrderStatus = (orderId: string, status: string) =>
    fetch(`${API_URL}/food-orders/${orderId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
    }).then(handleResponse);

export const updateMaintenanceRequestStatus = (requestId: string, status: string) =>
    fetch(`${API_URL}/maintenance-requests/${requestId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
    }).then(handleResponse);

// --- Room CRUD ---
export const createRoom = (data: { name: string; type: string; description?: string; price: number; maxGuests: number; amenities?: string[]; image?: string }) =>
    fetch(`${API_URL}/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    }).then(handleResponse);

export const updateRoom = (roomId: string, data: { name?: string; type?: string; description?: string; price?: number; maxGuests?: number; amenities?: string[]; image?: string }) =>
    fetch(`${API_URL}/rooms/${roomId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    }).then(handleResponse);

export const deleteRoom = (roomId: string) =>
    fetch(`${API_URL}/rooms/${roomId}`, {
        method: 'DELETE',
    }).then(handleResponse);

// --- Service Request Status Updates ---
export const updateLaundryRequestStatus = (requestId: string, status: string) =>
    fetch(`${API_URL}/laundry-requests/${requestId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
    }).then(handleResponse);

export const updateCarRentalStatus = (rentalId: string, status: string) =>
    fetch(`${API_URL}/car-rentals/${rentalId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
    }).then(handleResponse);