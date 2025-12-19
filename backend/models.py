from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import json

db = SQLAlchemy()

class Room(db.Model):
    id = db.Column(db.String, primary_key=True)
    name = db.Column(db.String(100))
    type = db.Column(db.String(50))
    description = db.Column(db.Text, default='')
    price = db.Column(db.Float)
    maxGuests = db.Column(db.Integer)
    amenities = db.Column(db.Text)  # JSON string
    image = db.Column(db.String(500))

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'type': self.type,
            'description': self.description or '',
            'price': self.price,
            'maxGuests': self.maxGuests,
            'amenities': json.loads(self.amenities) if self.amenities else [],
            'image': self.image
        }

class Reservation(db.Model):
    id = db.Column(db.String, primary_key=True)
    customer_id = db.Column(db.String, db.ForeignKey('customer.id'))
    roomId = db.Column(db.String, db.ForeignKey('room.id'))
    checkIn = db.Column(db.String(20))
    checkOut = db.Column(db.String(20))
    guests = db.Column(db.Integer)
    status = db.Column(db.String(20)) # e.g., 'confirmed', 'cancelled', 'completed'

    def to_dict(self):
        return {
            'id': self.id,
            'customer_id': self.customer_id,
            'roomId': self.roomId,
            'checkIn': self.checkIn,
            'checkOut': self.checkOut,
            'guests': self.guests,
            'status': self.status
        }

class Bill(db.Model):
    id = db.Column(db.String, primary_key=True)
    reservation_id = db.Column(db.String, db.ForeignKey('reservation.id'))
    customer_id = db.Column(db.String, db.ForeignKey('customer.id'))
    total = db.Column(db.Float)
    subtotal = db.Column(db.Float)
    tax = db.Column(db.Float)
    advance_payment = db.Column(db.Float, default=0.0)
    discount = db.Column(db.Float, default=0.0)
    createdAt = db.Column(db.String(20))
    status = db.Column(db.String(20)) # e.g., 'paid', 'unpaid'
    items = db.Column(db.Text) # JSON string

    def to_dict(self):
        return {
            'id': self.id,
            'reservation_id': self.reservation_id,
            'customer_id': self.customer_id,
            'total': self.total,
            'subtotal': self.subtotal,
            'tax': self.tax,
            'advance_payment': self.advance_payment,
            'discount': self.discount,
            'createdAt': self.createdAt,
            'status': self.status,
            'items': json.loads(self.items) if self.items else []
        }

class Review(db.Model):
    id = db.Column(db.String, primary_key=True)
    customer_id = db.Column(db.String, db.ForeignKey('customer.id'))
    rating = db.Column(db.Integer)
    comment = db.Column(db.Text)
    date = db.Column(db.String(20))

    def to_dict(self):
        return {
            'id': self.id,
            'customer_id': self.customer_id,
            'rating': self.rating,
            'comment': self.comment,
            'date': self.date,
        }

class Service(db.Model):
    id = db.Column(db.String, primary_key=True)
    name = db.Column(db.String(100))
    category = db.Column(db.String(50)) # e.g., 'Food', 'Laundry', 'Car Rental'
    description = db.Column(db.Text)
    price = db.Column(db.Float)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'category': self.category,
            'description': self.description,
            'price': self.price
        }

class HousekeepingTask(db.Model):
    id = db.Column(db.String, primary_key=True)
    roomId = db.Column(db.String, db.ForeignKey('room.id'))
    reservation_id = db.Column(db.String, db.ForeignKey('reservation.id'), nullable=True)
    status = db.Column(db.String(20)) # e.g., 'pending', 'completed'
    assignedTo = db.Column(db.String(50))

    def to_dict(self):
        return {
            'id': self.id,
            'roomId': self.roomId,
            'reservation_id': self.reservation_id,
            'status': self.status,
            'assignedTo': self.assignedTo
        }

class FoodOrder(db.Model):
    id = db.Column(db.String, primary_key=True)
    reservation_id = db.Column(db.String, db.ForeignKey('reservation.id'))
    items = db.Column(db.Text) # JSON string list
    status = db.Column(db.String(20)) # e.g., 'pending', 'delivered'
    createdAt = db.Column(db.String(30))

    def to_dict(self):
        return {
            'id': self.id,
            'reservation_id': self.reservation_id,
            'items': json.loads(self.items) if self.items else [],
            'status': self.status,
            'createdAt': self.createdAt
        }

class MaintenanceRequest(db.Model):
    id = db.Column(db.String, primary_key=True)
    roomId = db.Column(db.String, db.ForeignKey('room.id'))
    description = db.Column(db.Text)
    status = db.Column(db.String(20)) # e.g., 'pending', 'in_progress', 'completed'
    reportedAt = db.Column(db.String(30))

    def to_dict(self):
        return {
            'id': self.id,
            'roomId': self.roomId,
            'description': self.description,
            'status': self.status,
            'reportedAt': self.reportedAt
        }

class Customer(db.Model):
    id = db.Column(db.String, primary_key=True)
    username = db.Column(db.String(50), unique=True)
    password = db.Column(db.String(100))
    name = db.Column(db.String(100))
    
    reservations = db.relationship('Reservation', backref='customer', lazy=True)
    bills = db.relationship('Bill', backref='customer', lazy=True)
    reviews = db.relationship('Review', backref='customer', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'name': self.name
        }

class LaundryRequest(db.Model):
    id = db.Column(db.String, primary_key=True)
    reservation_id = db.Column(db.String, db.ForeignKey('reservation.id'))
    customer_id = db.Column(db.String, db.ForeignKey('customer.id'))
    items = db.Column(db.Text) # JSON string
    status = db.Column(db.String(20)) # e.g., 'pending', 'completed'
    createdAt = db.Column(db.String(30))
    cost = db.Column(db.Float)

    def to_dict(self):
        return {
            'id': self.id,
            'reservation_id': self.reservation_id,
            'customer_id': self.customer_id,
            'items': json.loads(self.items) if self.items else [],
            'status': self.status,
            'createdAt': self.createdAt,
            'cost': self.cost
        }

class CarRentalRequest(db.Model):
    id = db.Column(db.String, primary_key=True)
    reservation_id = db.Column(db.String, db.ForeignKey('reservation.id'))
    customer_id = db.Column(db.String, db.ForeignKey('customer.id'))
    car_type = db.Column(db.String(50))
    start_date = db.Column(db.String(30))
    end_date = db.Column(db.String(30))
    status = db.Column(db.String(20)) # e.g., 'confirmed', 'completed'
    cost = db.Column(db.Float)

    def to_dict(self):
        return {
            'id': self.id,
            'reservation_id': self.reservation_id,
            'customer_id': self.customer_id,
            'car_type': self.car_type,
            'start_date': self.start_date,
            'end_date': self.end_date,
            'status': self.status,
            'cost': self.cost
        }
