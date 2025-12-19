from flask import Flask, jsonify, request
from flask_cors import CORS
from models import db, Room, Reservation, Bill, Review, Service, HousekeepingTask, FoodOrder, MaintenanceRequest, Customer, LaundryRequest, CarRentalRequest
import os
import json
from datetime import datetime, date, timedelta
from sqlalchemy import func

app = Flask(__name__)
basedir = os.path.abspath(os.path.dirname(__file__))

# Use DATABASE_URL from environment if available, otherwise fall back to SQLite
db_uri = os.environ.get('DATABASE_URL', 'sqlite:///' + os.path.join(basedir, 'app.db'))

app.config['SQLALCHEMY_DATABASE_URI'] = db_uri
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

CORS(app)
db.init_app(app)

# --- Helpers ---
def _parse_iso_date(value: str, field_name: str) -> date:
    try:
        return datetime.strptime(value, '%Y-%m-%d').date()
    except Exception:
        raise ValueError(f"{field_name} must be in YYYY-MM-DD format")


def _reservation_conflicts(room_id: str, check_in: str, check_out: str, exclude_reservation_id: str | None = None) -> bool:
    q = Reservation.query.filter(
        Reservation.roomId == room_id,
        Reservation.status != 'cancelled',
        Reservation.checkIn < check_out,
        Reservation.checkOut > check_in,
    )
    if exclude_reservation_id:
        q = q.filter(Reservation.id != exclude_reservation_id)
    return q.first() is not None


# --- EXISTING GET ROUTES ---
@app.route('/rooms', methods=['GET'])
def get_rooms():
    rooms = Room.query.all()
    return jsonify([room.to_dict() for room in rooms])


@app.route('/rooms', methods=['POST'])
def create_room():
    data = request.json or {}
    required = ['name', 'type', 'price', 'maxGuests']
    missing = [k for k in required if data.get(k) in (None, '')]
    if missing:
        return jsonify({'error': f"Missing required fields: {', '.join(missing)}"}), 400

    room = Room(
        id=data.get('id') or f"room{int(datetime.now().timestamp())}",
        name=data['name'],
        type=data['type'],
        description=data.get('description', ''),
        price=float(data['price']),
        maxGuests=int(data['maxGuests']),
        amenities=json.dumps(data.get('amenities', [])),
        image=data.get('image', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=500&h=400&fit=crop')
    )
    db.session.add(room)
    db.session.commit()
    return jsonify(room.to_dict()), 201


@app.route('/rooms/<string:room_id>', methods=['GET', 'PUT', 'DELETE'])
def room_detail(room_id):
    room = Room.query.get(room_id)
    if not room:
        return jsonify({'error': 'Room not found'}), 404

    if request.method == 'GET':
        return jsonify(room.to_dict())

    if request.method == 'DELETE':
        db.session.delete(room)
        db.session.commit()
        return jsonify({'deleted': True})

    # PUT
    data = request.json or {}
    if 'name' in data:
        room.name = data['name']
    if 'type' in data:
        room.type = data['type']
    if 'description' in data:
        room.description = data['description']
    if 'price' in data:
        room.price = float(data['price'])
    if 'maxGuests' in data:
        room.maxGuests = int(data['maxGuests'])
    if 'amenities' in data:
        room.amenities = json.dumps(data['amenities'])
    if 'image' in data:
        room.image = data['image']
    db.session.commit()
    return jsonify(room.to_dict())

@app.route('/rooms/availability', methods=['POST'])
def check_room_availability():
    data = request.json or {}
    check_in = data.get('checkIn')
    check_out = data.get('checkOut')
    guests = data.get('guests')

    if not all([check_in, check_out, guests]):
        return jsonify({'error': 'Missing required fields: checkIn, checkOut, guests'}), 400

    try:
        check_in_d = _parse_iso_date(check_in, 'checkIn')
        check_out_d = _parse_iso_date(check_out, 'checkOut')
        guests_i = int(guests)
    except Exception as e:
        return jsonify({'error': str(e)}), 400

    if check_in_d >= check_out_d:
        return jsonify({'error': 'checkIn must be before checkOut'}), 400
    if guests_i <= 0:
        return jsonify({'error': 'guests must be a positive integer'}), 400

    # Find rooms that are unavailable
    conflicting_reservations = db.session.query(Reservation.roomId).filter(
        Reservation.status != 'cancelled',
        Reservation.checkIn < check_out,
        Reservation.checkOut > check_in
    ).distinct()

    unavailable_room_ids = [r.roomId for r in conflicting_reservations]

    # Find rooms that meet guest count and are not unavailable
    available_rooms = Room.query.filter(
        Room.maxGuests >= guests_i,
        ~Room.id.in_(unavailable_room_ids)
    ).all()

    return jsonify([room.to_dict() for room in available_rooms])

@app.route('/reservations', methods=['GET'])
def get_reservations():
    # Example: /reservations?customer_id=cust1
    customer_id = request.args.get('customer_id')
    query = Reservation.query
    if customer_id:
        query = query.filter_by(customer_id=customer_id)
    reservations = query.all()
    return jsonify([res.to_dict() for res in reservations])

@app.route('/customers', methods=['GET'])
def get_customers():
    customers = Customer.query.all()
    return jsonify([customer.to_dict() for customer in customers])


@app.route('/bills', methods=['GET'])
def get_bills():
    bills = Bill.query.all()
    return jsonify([bill.to_dict() for bill in bills])

@app.route('/reviews', methods=['GET'])
def get_reviews():
    reviews = Review.query.all()
    return jsonify([r.to_dict() for r in reviews])

@app.route('/reviews', methods=['POST'])
def create_review():
    data = request.json or {}
    required = ['customer_id', 'rating', 'comment']
    missing = [k for k in required if data.get(k) in (None, '')]
    if missing:
        return jsonify({'error': f"Missing required fields: {', '.join(missing)}"}), 400

    review = Review(
        id=f"rev{int(datetime.now().timestamp())}",
        customer_id=data['customer_id'],
        rating=int(data['rating']),
        comment=data['comment'],
        date=data.get('date') or datetime.now().strftime('%Y-%m-%d'),
    )

    db.session.add(review)
    db.session.commit()
    return jsonify(review.to_dict()), 201

@app.route('/services', methods=['GET'])
def get_services():
    services = Service.query.all()
    return jsonify([s.to_dict() for s in services])

@app.route('/services', methods=['POST'])
def create_service():
    data = request.json or {}
    required = ['name', 'category', 'description', 'price']
    missing = [k for k in required if data.get(k) in (None, '')]
    if missing:
        return jsonify({'error': f"Missing required fields: {', '.join(missing)}"}), 400

    service = Service(
        id=data.get('id') or f"serv{int(datetime.now().timestamp())}",
        name=data['name'],
        category=data['category'],
        description=data['description'],
        price=float(data.get('price') or 0),
    )

    db.session.add(service)
    db.session.commit()
    return jsonify(service.to_dict()), 201

@app.route('/services/<string:service_id>', methods=['PUT', 'DELETE'])
def service_detail(service_id):
    service = Service.query.get(service_id)
    if not service:
        return jsonify({'error': 'Service not found'}), 404

    if request.method == 'PUT':
        data = request.json or {}
        if 'name' in data:
            service.name = data['name']
        if 'category' in data:
            service.category = data['category']
        if 'description' in data:
            service.description = data['description']
        if 'price' in data:
            service.price = float(data['price'])
        db.session.commit()
        return jsonify(service.to_dict())

    if request.method == 'DELETE':
        db.session.delete(service)
        db.session.commit()
        return jsonify({'deleted': True})

# --- AUTH ---
@app.route('/customer/login', methods=['POST'])
def login():
    data = request.json
    customer = Customer.query.filter_by(username=data.get('username'), password=data.get('password')).first()
    if customer:
        return jsonify(customer.to_dict())
    return jsonify({'error': 'Invalid credentials'}), 401

# --- RESERVATION MODIFICATION & CREATION ---
@app.route('/reservations', methods=['POST'])
def create_reservation():
    data = request.json or {}

    required = ['roomId', 'customer_id', 'checkIn', 'checkOut', 'guests']
    missing = [k for k in required if data.get(k) in (None, '')]
    if missing:
        return jsonify({'error': f"Missing required fields: {', '.join(missing)}"}), 400

    room = Room.query.get(data['roomId'])
    if not room:
        return jsonify({'error': 'Room not found'}), 404

    try:
        check_in_d = _parse_iso_date(data['checkIn'], 'checkIn')
        check_out_d = _parse_iso_date(data['checkOut'], 'checkOut')
        guests_i = int(data['guests'])
    except Exception as e:
        return jsonify({'error': str(e)}), 400

    if check_in_d >= check_out_d:
        return jsonify({'error': 'checkIn must be before checkOut'}), 400
    if guests_i <= 0:
        return jsonify({'error': 'guests must be a positive integer'}), 400
    if guests_i > int(room.maxGuests):
        return jsonify({'error': f"guests exceeds room capacity (max {room.maxGuests})"}), 400

    check_in = check_in_d.strftime('%Y-%m-%d')
    check_out = check_out_d.strftime('%Y-%m-%d')

    if _reservation_conflicts(room.id, check_in, check_out):
        return jsonify({'error': 'Room is not available for the selected dates'}), 409

    new_res = Reservation(
        id=f"res{int(datetime.now().timestamp())}",
        roomId=room.id,
        customer_id=data['customer_id'],
        checkIn=check_in,
        checkOut=check_out,
        guests=guests_i,
        status=data.get('status', 'pending')
    )
    db.session.add(new_res)
    db.session.commit()
    return jsonify(new_res.to_dict()), 201

@app.route('/reservations/<string:res_id>', methods=['PUT'])
def modify_reservation(res_id):
    reservation = Reservation.query.get(res_id)
    if not reservation:
        return jsonify({'error': 'Reservation not found'}), 404

    data = request.json or {}
    new_check_in = data.get('checkIn', reservation.checkIn)
    new_check_out = data.get('checkOut', reservation.checkOut)
    new_guests = data.get('guests', reservation.guests)

    room = Room.query.get(reservation.roomId)
    if not room:
        return jsonify({'error': 'Room not found'}), 404

    try:
        check_in_d = _parse_iso_date(str(new_check_in), 'checkIn')
        check_out_d = _parse_iso_date(str(new_check_out), 'checkOut')
        guests_i = int(new_guests)
    except Exception as e:
        return jsonify({'error': str(e)}), 400

    if check_in_d >= check_out_d:
        return jsonify({'error': 'checkIn must be before checkOut'}), 400
    if guests_i <= 0:
        return jsonify({'error': 'guests must be a positive integer'}), 400
    if guests_i > int(room.maxGuests):
        return jsonify({'error': f"guests exceeds room capacity (max {room.maxGuests})"}), 400

    check_in = check_in_d.strftime('%Y-%m-%d')
    check_out = check_out_d.strftime('%Y-%m-%d')

    if _reservation_conflicts(room.id, check_in, check_out, exclude_reservation_id=reservation.id):
        return jsonify({'error': 'Room is not available for the selected dates'}), 409

    reservation.checkIn = check_in
    reservation.checkOut = check_out
    reservation.guests = guests_i
    db.session.commit()
    return jsonify(reservation.to_dict())

@app.route('/reservations/<string:res_id>/status', methods=['POST'])
def update_reservation_status(res_id):
    reservation = Reservation.query.get(res_id)
    if not reservation:
        return jsonify({'error': 'Reservation not found'}), 404

    data = request.json or {}
    new_status = data.get('status')
    if not new_status:
        return jsonify({'error': 'Missing required field: status'}), 400

    # Keep this permissive for now; later we can enforce a strict transition graph.
    reservation.status = new_status
    db.session.commit()
    return jsonify(reservation.to_dict())

@app.route('/reservations/<string:res_id>/cancel', methods=['POST'])
def cancel_reservation(res_id):
    reservation = Reservation.query.get(res_id)
    if not reservation:
        return jsonify({'error': 'Reservation not found'}), 404
    reservation.status = 'cancelled'
    db.session.commit()
    return jsonify(reservation.to_dict())

# --- Billing ---

def _recalculate_bill_totals(bill: Bill):
    items = json.loads(bill.items) if bill.items else []
    subtotal = sum(float(i.get('amount', 0) or 0) for i in items)
    tax = float(bill.tax or 0)
    discount = float(bill.discount or 0)
    advance = float(bill.advance_payment or 0)

    bill.subtotal = subtotal
    bill.total = max(0.0, subtotal + tax - discount - advance)


@app.route('/bills', methods=['POST'])
def create_bill():
    data = request.json or {}
    required = ['reservation_id', 'customer_id']
    missing = [k for k in required if data.get(k) in (None, '')]
    if missing:
        return jsonify({'error': f"Missing required fields: {', '.join(missing)}"}), 400

    items = data.get('items') or []
    # Expect items like [{description, amount}, ...]
    try:
        items_json = json.dumps(items)
    except TypeError:
        return jsonify({'error': 'items must be JSON-serializable'}), 400

    bill = Bill(
        id=f"bill{int(datetime.now().timestamp())}",
        reservation_id=data['reservation_id'],
        customer_id=data['customer_id'],
        tax=float(data.get('tax', 0) or 0),
        discount=float(data.get('discount', 0) or 0),
        advance_payment=float(data.get('advance_payment', 0) or 0),
        createdAt=datetime.now().strftime('%Y-%m-%d'),
        status=data.get('status', 'unpaid'),
        items=items_json,
        subtotal=0.0,
        total=0.0,
    )

    _recalculate_bill_totals(bill)
    db.session.add(bill)
    db.session.commit()
    return jsonify(bill.to_dict()), 201


@app.route('/bills/<string:bill_id>/add_item', methods=['POST'])
def add_bill_item(bill_id):
    bill = Bill.query.get(bill_id)
    if not bill:
        return jsonify({'error': 'Bill not found'}), 404

    data = request.json or {}
    if not data.get('description') or data.get('amount') is None:
        return jsonify({'error': 'Missing required fields: description, amount'}), 400

    items = json.loads(bill.items) if bill.items else []
    items.append({'description': data.get('description'), 'amount': float(data.get('amount') or 0)})
    bill.items = json.dumps(items)

    _recalculate_bill_totals(bill)
    db.session.commit()
    return jsonify(bill.to_dict())


@app.route('/bills/<string:bill_id>/pay', methods=['POST'])
def pay_bill(bill_id):
    bill = Bill.query.get(bill_id)
    if not bill:
        return jsonify({'error': 'Bill not found'}), 404

    bill.status = 'paid'
    db.session.commit()
    return jsonify(bill.to_dict())

# --- NEW: LAUNDRY & CAR RENTAL SERVICES ---
@app.route('/laundry-requests', methods=['GET', 'POST'])
def handle_laundry_requests():
    if request.method == 'POST':
        data = request.json or {}
        required = ['reservation_id', 'customer_id', 'items', 'cost']
        missing = [k for k in required if data.get(k) in (None, '')]
        if missing:
            return jsonify({'error': f"Missing required fields: {', '.join(missing)}"}), 400

        new_req = LaundryRequest(
            id=data.get('id') or f"laund{int(datetime.now().timestamp())}",
            reservation_id=data['reservation_id'],
            customer_id=data['customer_id'],
            items=json.dumps(data['items']),
            status=data.get('status', 'pending'),
            createdAt=data.get('createdAt') or datetime.now().isoformat(),
            cost=float(data.get('cost') or 0)
        )
        db.session.add(new_req)
        db.session.commit()
        return jsonify(new_req.to_dict()), 201

    reqs = LaundryRequest.query.all()
    return jsonify([r.to_dict() for r in reqs])


@app.route('/laundry-requests/<string:req_id>', methods=['GET', 'PUT', 'DELETE'])
def laundry_request_detail(req_id):
    req = LaundryRequest.query.get(req_id)
    if not req:
        return jsonify({'error': 'Laundry request not found'}), 404

    if request.method == 'GET':
        return jsonify(req.to_dict())

    if request.method == 'DELETE':
        db.session.delete(req)
        db.session.commit()
        return jsonify({'deleted': True})

    data = request.json or {}
    if 'items' in data:
        req.items = json.dumps(data.get('items') or [])
    if 'cost' in data:
        req.cost = float(data.get('cost') or 0)
    if 'status' in data:
        req.status = data.get('status')
    db.session.commit()
    return jsonify(req.to_dict())


@app.route('/laundry-requests/<string:req_id>/status', methods=['POST'])
def laundry_request_status(req_id):
    req = LaundryRequest.query.get(req_id)
    if not req:
        return jsonify({'error': 'Laundry request not found'}), 404

    data = request.json or {}
    if not data.get('status'):
        return jsonify({'error': 'Missing required field: status'}), 400

    req.status = data['status']
    db.session.commit()
    return jsonify(req.to_dict())


@app.route('/car-rentals', methods=['GET', 'POST'])
def handle_car_rentals():
    if request.method == 'POST':
        data = request.json or {}
        required = ['reservation_id', 'customer_id', 'car_type', 'start_date', 'end_date', 'cost']
        missing = [k for k in required if data.get(k) in (None, '')]
        if missing:
            return jsonify({'error': f"Missing required fields: {', '.join(missing)}"}), 400

        new_req = CarRentalRequest(
            id=data.get('id') or f"car{int(datetime.now().timestamp())}",
            reservation_id=data['reservation_id'],
            customer_id=data['customer_id'],
            car_type=data['car_type'],
            start_date=data['start_date'],
            end_date=data['end_date'],
            status=data.get('status', 'confirmed'),
            cost=float(data.get('cost') or 0)
        )
        db.session.add(new_req)
        db.session.commit()
        return jsonify(new_req.to_dict()), 201

    reqs = CarRentalRequest.query.all()
    return jsonify([r.to_dict() for r in reqs])


@app.route('/car-rentals/<string:req_id>', methods=['GET', 'PUT', 'DELETE'])
def car_rental_detail(req_id):
    req = CarRentalRequest.query.get(req_id)
    if not req:
        return jsonify({'error': 'Car rental not found'}), 404

    if request.method == 'GET':
        return jsonify(req.to_dict())

    if request.method == 'DELETE':
        db.session.delete(req)
        db.session.commit()
        return jsonify({'deleted': True})

    data = request.json or {}
    if 'car_type' in data:
        req.car_type = data.get('car_type')
    if 'start_date' in data:
        req.start_date = data.get('start_date')
    if 'end_date' in data:
        req.end_date = data.get('end_date')
    if 'cost' in data:
        req.cost = float(data.get('cost') or 0)
    if 'status' in data:
        req.status = data.get('status')
    db.session.commit()
    return jsonify(req.to_dict())


@app.route('/car-rentals/<string:req_id>/status', methods=['POST'])
def car_rental_status(req_id):
    req = CarRentalRequest.query.get(req_id)
    if not req:
        return jsonify({'error': 'Car rental not found'}), 404

    data = request.json or {}
    if not data.get('status'):
        return jsonify({'error': 'Missing required field: status'}), 400

    req.status = data['status']
    db.session.commit()
    return jsonify(req.to_dict())

# --- NEW: REPORTS & ANALYTICS ---
@app.route('/reports/occupancy', methods=['GET'])
def get_occupancy_report():
    # Example: /reports/occupancy?start_date=2025-01-01&end_date=2025-01-31
    start_str = request.args.get('start_date')
    end_str = request.args.get('end_date')

    if not start_str or not end_str:
        return jsonify({"error": "start_date and end_date parameters are required"}), 400

    try:
        start_d = _parse_iso_date(start_str, 'start_date')
        end_d = _parse_iso_date(end_str, 'end_date')
    except Exception as e:
        return jsonify({'error': str(e)}), 400

    if start_d > end_d:
        return jsonify({'error': 'start_date must be on or before end_date'}), 400

    total_rooms = Room.query.count()
    if total_rooms == 0:
        return jsonify({
            'period': f'{start_str} to {end_str}',
            'total_rooms': 0,
            'days': [],
            'room_nights_occupied': 0,
            'room_nights_total': 0,
            'average_occupancy_rate': 0,
            'total_reservations_in_period': 0,
        })

    num_days = (end_d - start_d).days + 1
    days = []
    room_nights_occupied = 0

    # Pull reservations overlapping the requested window (excluding cancelled)
    start_iso = start_d.strftime('%Y-%m-%d')
    end_iso_exclusive = (end_d + timedelta(days=1)).strftime('%Y-%m-%d')
    reservations = Reservation.query.filter(
        Reservation.status != 'cancelled',
        Reservation.checkIn < end_iso_exclusive,
        Reservation.checkOut > start_iso,
    ).all()

    for i in range(num_days):
        day = start_d + timedelta(days=i)
        day_iso = day.strftime('%Y-%m-%d')
        occupied_room_ids = set()

        for r in reservations:
            # Treat occupancy as checkIn <= day < checkOut
            if r.checkIn <= day_iso and r.checkOut > day_iso:
                occupied_room_ids.add(r.roomId)

        occupied = len(occupied_room_ids)
        room_nights_occupied += occupied
        days.append({
            'date': day_iso,
            'occupied_rooms': occupied,
            'occupancy_rate': round((occupied / total_rooms) * 100, 2)
        })

    room_nights_total = total_rooms * num_days
    average_rate = round((room_nights_occupied / room_nights_total) * 100, 2) if room_nights_total > 0 else 0

    return jsonify({
        'period': f'{start_str} to {end_str}',
        'total_rooms': total_rooms,
        'days': days,
        'room_nights_occupied': room_nights_occupied,
        'room_nights_total': room_nights_total,
        'average_occupancy_rate': average_rate,
        'total_reservations_in_period': len(reservations),
    })

@app.route('/reports/revenue', methods=['GET'])
def get_revenue_report():
    paid_bills = Bill.query.filter_by(status='paid').all()
    total_revenue = sum(bill.total for bill in paid_bills)
    return jsonify({'total_revenue': total_revenue, 'from_bills': len(paid_bills)})

@app.route('/reviews/rating', methods=['GET'])
def get_average_rating():
    avg_rating = db.session.query(func.avg(Review.rating)).scalar()
    count = Review.query.count()
    return jsonify({
        'average_rating': round(avg_rating, 2) if avg_rating else 0,
        'review_count': count
    })

# --- Staff dashboards (CRUD) ---
@app.route('/housekeeping-tasks', methods=['GET', 'POST'])
def housekeeping_tasks_collection():
    if request.method == 'POST':
        data = request.json or {}
        required = ['roomId', 'assignedTo']
        missing = [k for k in required if data.get(k) in (None, '')]
        if missing:
            return jsonify({'error': f"Missing required fields: {', '.join(missing)}"}), 400

        task = HousekeepingTask(
            id=data.get('id') or f"hk{int(datetime.now().timestamp())}",
            roomId=data['roomId'],
            reservation_id=data.get('reservation_id'),
            status=data.get('status', 'dirty'),
            assignedTo=data['assignedTo'],
        )
        db.session.add(task)
        db.session.commit()
        return jsonify(task.to_dict()), 201

    tasks = HousekeepingTask.query.all()
    return jsonify([t.to_dict() for t in tasks])


@app.route('/housekeeping-tasks/<string:task_id>', methods=['GET', 'PUT', 'DELETE'])
def housekeeping_task_detail(task_id):
    task = HousekeepingTask.query.get(task_id)
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    if request.method == 'GET':
        return jsonify(task.to_dict())

    if request.method == 'DELETE':
        db.session.delete(task)
        db.session.commit()
        return jsonify({'deleted': True})

    data = request.json or {}
    if 'roomId' in data:
        task.roomId = data.get('roomId')
    if 'reservation_id' in data:
        task.reservation_id = data.get('reservation_id')
    if 'assignedTo' in data:
        task.assignedTo = data.get('assignedTo')
    if 'status' in data:
        task.status = data.get('status')

    db.session.commit()
    return jsonify(task.to_dict())


@app.route('/housekeeping-tasks/<string:task_id>/status', methods=['POST'])
def update_housekeeping_status(task_id):
    task = HousekeepingTask.query.get(task_id)
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    data = request.json or {}
    if not data.get('status'):
        return jsonify({'error': 'Missing required field: status'}), 400

    task.status = data['status']
    db.session.commit()
    return jsonify(task.to_dict())


@app.route('/food-orders', methods=['GET', 'POST'])
def food_orders_collection():
    if request.method == 'POST':
        data = request.json or {}
        required = ['reservation_id', 'items']
        missing = [k for k in required if data.get(k) in (None, '')]
        if missing:
            return jsonify({'error': f"Missing required fields: {', '.join(missing)}"}), 400

        order = FoodOrder(
            id=data.get('id') or f"fo{int(datetime.now().timestamp())}",
            reservation_id=data['reservation_id'],
            items=json.dumps(data.get('items') or []),
            status=data.get('status', 'pending'),
            createdAt=data.get('createdAt') or datetime.now().isoformat(),
        )
        db.session.add(order)
        db.session.commit()
        return jsonify(order.to_dict()), 201

    orders = FoodOrder.query.all()
    return jsonify([o.to_dict() for o in orders])


@app.route('/food-orders/<string:order_id>', methods=['GET', 'PUT', 'DELETE'])
def food_order_detail(order_id):
    order = FoodOrder.query.get(order_id)
    if not order:
        return jsonify({'error': 'Order not found'}), 404

    if request.method == 'GET':
        return jsonify(order.to_dict())

    if request.method == 'DELETE':
        db.session.delete(order)
        db.session.commit()
        return jsonify({'deleted': True})

    data = request.json or {}
    if 'reservation_id' in data:
        order.reservation_id = data.get('reservation_id')
    if 'items' in data:
        order.items = json.dumps(data.get('items') or [])
    if 'status' in data:
        order.status = data.get('status')

    db.session.commit()
    return jsonify(order.to_dict())


@app.route('/food-orders/<string:order_id>/status', methods=['POST'])
def update_food_order_status(order_id):
    order = FoodOrder.query.get(order_id)
    if not order:
        return jsonify({'error': 'Order not found'}), 404

    data = request.json or {}
    if not data.get('status'):
        return jsonify({'error': 'Missing required field: status'}), 400

    order.status = data['status']
    db.session.commit()
    return jsonify(order.to_dict())


@app.route('/maintenance-requests', methods=['GET', 'POST'])
def maintenance_requests_collection():
    if request.method == 'POST':
        data = request.json or {}
        required = ['roomId', 'description']
        missing = [k for k in required if data.get(k) in (None, '')]
        if missing:
            return jsonify({'error': f"Missing required fields: {', '.join(missing)}"}), 400

        req = MaintenanceRequest(
            id=data.get('id') or f"mr{int(datetime.now().timestamp())}",
            roomId=data['roomId'],
            description=data['description'],
            status=data.get('status', 'pending'),
            reportedAt=data.get('reportedAt') or datetime.now().isoformat(),
        )
        db.session.add(req)
        db.session.commit()
        return jsonify(req.to_dict()), 201

    reqs = MaintenanceRequest.query.all()
    return jsonify([r.to_dict() for r in reqs])


@app.route('/maintenance-requests/<string:req_id>', methods=['GET', 'PUT', 'DELETE'])
def maintenance_request_detail(req_id):
    req = MaintenanceRequest.query.get(req_id)
    if not req:
        return jsonify({'error': 'Request not found'}), 404

    if request.method == 'GET':
        return jsonify(req.to_dict())

    if request.method == 'DELETE':
        db.session.delete(req)
        db.session.commit()
        return jsonify({'deleted': True})

    data = request.json or {}
    if 'roomId' in data:
        req.roomId = data.get('roomId')
    if 'description' in data:
        req.description = data.get('description')
    if 'status' in data:
        req.status = data.get('status')

    db.session.commit()
    return jsonify(req.to_dict())


@app.route('/maintenance-requests/<string:request_id>/status', methods=['POST'])
def update_maintenance_request_status(request_id):
    req = MaintenanceRequest.query.get(request_id)
    if not req:
        return jsonify({'error': 'Request not found'}), 404

    data = request.json or {}
    if not data.get('status'):
        return jsonify({'error': 'Missing required field: status'}), 400

    req.status = data['status']
    db.session.commit()
    return jsonify(req.to_dict())

# --- Main ---
if __name__ == '__main__':
    from seed import seed_data
    with app.app_context():
        seed_data()
    app.run(debug=True, port=5000)