// src/services/mockData.ts

export const mockRooms = [
    { id: '101', name: 'Deluxe King Suite', type: 'Suite', price: 5000, maxGuests: 2, amenities: ['Free Wifi', 'Coffee Machine', 'Ocean View'], image: 'https://images.unsplash.com/photo-1560200353-ce0a4a27d157?w=500&h=400&fit=crop' },
    { id: '102', name: 'Executive Double Room', type: 'Double', price: 3500, maxGuests: 2, amenities: ['Free Wifi', 'Room Service'], image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=500&h=400&fit=crop' },
    { id: '103', name: 'Standard Single Room', type: 'Single', price: 2000, maxGuests: 1, amenities: ['Free Wifi'], image: 'https://images.unsplash.com/photo-1618773928121-c6993d943b35?w=500&h=400&fit=crop' },
];

export const mockReservations = [
    { id: 'res1', guestName: 'John Doe', roomId: '101', checkIn: '2025-12-20', checkOut: '2025-12-25', guests: 2, status: 'confirmed' },
    { id: 'res2', guestName: 'Jane Smith', roomId: '102', checkIn: '2025-12-22', checkOut: '2025-12-24', guests: 2, status: 'pending' },
    { id: 'res3', guestName: 'Peter Jones', roomId: '103', checkIn: '2025-12-28', checkOut: '2025-12-30', guests: 1, status: 'checked-in' },
];

export const mockBills = [
    { id: 'bill1', guestName: 'John Doe', roomNumber: '101', total: 25000, subtotal: 22500, tax: 2500, createdAt: '2025-12-25', dueDate: '2025-12-25', status: 'paid', items: [
        { id: 'item1', description: 'Room Charge (5 nights)', quantity: 5, unitPrice: 5000, total: 25000 }
    ] },
    { id: 'bill2', guestName: 'Jane Smith', roomNumber: '102', total: 7000, subtotal: 6300, tax: 700, createdAt: '2025-12-24', dueDate: '2025-12-24', status: 'unpaid', items: [
        { id: 'item1', description: 'Room Charge (2 nights)', quantity: 2, unitPrice: 3500, total: 7000 }
    ] },
];

export const mockReviews = [
    { id: 'rev1', guestName: 'John Doe', rating: 5, comment: 'Amazing hotel, great service!', date: '2025-12-26', verified: true },
    { id: 'rev2', guestName: 'Jane Smith', rating: 4, comment: 'Good value for money.', date: '2025-12-25', verified: false },
];

export const mockServices = [
    { id: 'serv1', name: 'Room Service Breakfast', category: 'Dining', description: 'Enjoy a delicious breakfast in your room.', price: 500 },
    { id: 'serv2', name: 'Laundry Service', category: 'Housekeeping', description: 'Professional laundry and dry cleaning.', price: 200 },
    { id: 'serv3', name: 'Airport Transfer', category: 'Transportation', description: 'Private car for airport pickup and drop.', price: 1500 },
    { id: 'serv4', name: 'Swedish Massage', category: 'Wellness', description: 'Relaxing full body massage.', price: 2500 },
];

export const mockHousekeepingTasks = [
    { id: 'hk1', roomId: '101', status: 'clean', assignedTo: 'Maria' },
    { id: 'hk2', roomId: '102', status: 'dirty', assignedTo: 'John' },
    { id: 'hk3', roomId: '103', status: 'in-progress', assignedTo: 'Maria' },
];

export const mockFoodOrders = [
    { id: 'fo1', roomId: '101', items: ['Club Sandwich', 'Fries'], status: 'delivered', createdAt: '2025-12-22T14:00:00Z' },
    { id: 'fo2', roomId: '103', items: ['Pizza', 'Coke'], status: 'preparing', createdAt: '2025-12-28T19:30:00Z' },
];

export const mockMaintenanceRequests = [
    { id: 'mr1', roomId: '102', description: 'Leaky faucet in the bathroom', status: 'in-progress', reportedAt: '2025-12-22T10:00:00Z' },
    { id: 'mr2', roomId: '101', description: 'AC not cooling properly', status: 'resolved', reportedAt: '2025-12-21T15:00:00Z' },
    { id: 'mr3', roomId: '103', description: 'TV remote not working', status: 'pending', reportedAt: '2025-12-28T20:00:00Z' },
];

export const mockCustomerBookings = [
    { id: 'book1', roomId: '101', checkIn: '2025-12-20', checkOut: '2025-12-25', status: 'confirmed', total: 25000 },
    { id: 'book2', roomId: '102', checkIn: '2026-01-10', checkOut: '2026-01-15', status: 'pending', total: 17500 },
];

export const mockCustomers = [
    { id: 'cust1', username: 'user', password: 'password', name: 'John Doe' },
    { id: 'cust2', username: 'jane', password: 'password', name: 'Jane Smith' },
];
