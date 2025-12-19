from app import app, db
from models import Room, Reservation, Bill, Review, Service, HousekeepingTask, FoodOrder, MaintenanceRequest, Customer, LaundryRequest, CarRentalRequest
import json
from datetime import datetime, timedelta

def seed_data():
    with app.app_context():
        # Recreate the database
        db.drop_all()
        db.create_all()

        print("Cleared and recreated database.")

        # --- SEED DATA ---

        # 1. Rooms
        rooms = [
            Room(
                id='101',
                name='Deluxe King Suite',
                type='Suite',
                description='Spacious king suite with ocean views, premium amenities, and a dedicated lounge area.',
                price=5000,
                maxGuests=2,
                amenities=json.dumps(['Free Wifi', 'Coffee Machine', 'Ocean View', 'Mini Bar', 'Smart TV']),
                image='https://images.unsplash.com/photo-1560200353-ce0a4a27d157?w=500&h=400&fit=crop'
            ),
            Room(
                id='102',
                name='Executive Double Room',
                type='Double',
                description='Comfortable executive room with a work desk, city views, and enhanced room service options.',
                price=3500,
                maxGuests=2,
                amenities=json.dumps(['Free Wifi', 'Room Service', 'City View', 'Work Desk']),
                image='https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=500&h=400&fit=crop'
            ),
            Room(
                id='103',
                name='Standard Single Room',
                type='Single',
                description='Cozy single room ideal for solo travelers with essential amenities and fast Wi‑Fi.',
                price=2000,
                maxGuests=1,
                amenities=json.dumps(['Free Wifi', 'Basic Toiletries']),
                image='https://images.unsplash.com/photo-1618773928121-c6993d943b35?w=500&h=400&fit=crop'
            ),
            Room(
                id='201',
                name='Ocean View Family Suite',
                type='Suite',
                description='Large family suite featuring ocean views, a kitchenette, and extra space for groups.',
                price=6500,
                maxGuests=4,
                amenities=json.dumps(['Free Wifi', 'Ocean View', 'Kitchenette', 'Two Bathrooms']),
                image='https://images.unsplash.com/photo-1590490360182-c33d57733427?w=500&h=400&fit=crop'
            ),
        ]
        db.session.add_all(rooms)

        # 2. Customers
        customers = [
            Customer(id='cust1', username='user', password='password', name='John Doe'),
            Customer(id='cust2', username='jane', password='password', name='Jane Smith'),
            Customer(id='cust3', username='mike', password='password', name='Mike Johnson'),
        ]
        db.session.add_all(customers)
        db.session.commit() # Commit customers to use their IDs

        # 3. Reservations
        today = datetime.now()
        reservations = [
            Reservation(id='res1', customer_id='cust1', roomId='101', checkIn=(today - timedelta(days=2)).strftime('%Y-%m-%d'), checkOut=(today + timedelta(days=3)).strftime('%Y-%m-%d'), guests=2, status='checked-in'),
            Reservation(id='res2', customer_id='cust2', roomId='103', checkIn=(today - timedelta(days=1)).strftime('%Y-%m-%d'), checkOut=(today + timedelta(days=1)).strftime('%Y-%m-%d'), guests=1, status='checked-in'),
            Reservation(id='res3', customer_id='cust2', roomId='102', checkIn=(today + timedelta(days=5)).strftime('%Y-%m-%d'), checkOut=(today + timedelta(days=7)).strftime('%Y-%m-%d'), guests=2, status='confirmed'),
            Reservation(id='res4', customer_id='cust3', roomId='201', checkIn=(today + timedelta(days=10)).strftime('%Y-%m-%d'), checkOut=(today + timedelta(days=15)).strftime('%Y-%m-%d'), guests=4, status='confirmed'),
            Reservation(id='res6', customer_id='cust1', roomId='102', checkIn=(today - timedelta(days=20)).strftime('%Y-%m-%d'), checkOut=(today - timedelta(days=18)).strftime('%Y-%m-%d'), guests=2, status='completed'),
        ]
        db.session.add_all(reservations)
        db.session.commit() # Commit reservations to use their IDs

        # 4. Bills
        bills = [
            Bill(id='bill1', reservation_id='res1', customer_id='cust1', total=27500, subtotal=25000, tax=2500, advance_payment=5000, discount=0, createdAt=(today - timedelta(days=1)).strftime('%Y-%m-%d'), status='unpaid', items=json.dumps([{'description': 'Room Charge', 'amount': 25000}])),
            Bill(id='bill2', reservation_id='res6', customer_id='cust1', total=7000, subtotal=6300, tax=700, advance_payment=7000, discount=0, createdAt=(today - timedelta(days=18)).strftime('%Y-%m-%d'), status='paid', items=json.dumps([{'description': 'Room Charge', 'amount': 7000}])),
            Bill(id='bill3', reservation_id='res2', customer_id='cust2', total=4500, subtotal=4000, tax=500, advance_payment=1000, discount=0, createdAt=(today).strftime('%Y-%m-%d'), status='unpaid', items=json.dumps([{'description': 'Room Charge', 'amount': 4000}, {'description': 'Room Service', 'amount': 500}])),
        ]
        db.session.add_all(bills)

        # 5. Reviews
        reviews = [
            Review(id='rev1', customer_id='cust1', rating=5, comment='Amazing hotel, great service!', date=(today - timedelta(days=15)).strftime('%Y-%m-%d')),
            Review(id='rev2', customer_id='cust2', rating=4, comment='Good value for money.', date=(today - timedelta(days=45)).strftime('%Y-%m-%d')),
        ]
        db.session.add_all(reviews)

        # 6. Services (generic definitions)
        services = [
            Service(id='serv_laundry', name='Standard Laundry', category='Laundry', description='Wash and fold per kg.', price=250),
            Service(id='serv_car', name='Sedan Rental', category='Car Rental', description='Standard sedan per day.', price=3000),
            Service(id='serv_food', name='Room Service', category='Dining', description='In-room dining service.', price=0),
        ]
        db.session.add_all(services)

        # 7. Housekeeping, Food Orders, Maintenance
        housekeeping_tasks = [ HousekeepingTask(id='hk1', roomId='101', reservation_id='res1', status='clean', assignedTo='Maria') ]
        food_orders = [ FoodOrder(id='fo1', reservation_id='res1', items=json.dumps(['Club Sandwich']), status='delivered', createdAt=today.isoformat()) ]
        maintenance_requests = [ MaintenanceRequest(id='mr1', roomId='102', description='Leaky faucet', status='pending', reportedAt=today.isoformat()) ]
        db.session.add_all(housekeeping_tasks)
        db.session.add_all(food_orders)
        db.session.add_all(maintenance_requests)
        
        # 8. New Service Requests (Laundry & Car Rental)
        laundry_requests = [
            LaundryRequest(id='laund1', reservation_id='res1', customer_id='cust1', items=json.dumps([{'item': 'Shirts', 'quantity': 5}]), status='completed', createdAt=(today - timedelta(days=1)).isoformat(), cost=500),
        ]
        car_rental_requests = [
            CarRentalRequest(id='car1', reservation_id='res3', customer_id='cust2', car_type='Sedan', start_date=(today + timedelta(days=5)).isoformat(), end_date=(today + timedelta(days=7)).isoformat(), status='confirmed', cost=6000),
        ]
        db.session.add_all(laundry_requests)
        db.session.add_all(car_rental_requests)


        
        db.session.commit()
        print("Database seeded with rich mock data!")

if __name__ == '__main__':
    seed_data()