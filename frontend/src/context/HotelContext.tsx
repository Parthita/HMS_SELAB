import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import {
  getRooms,
  getCustomers,
  getReservations,
  getBills,
  getReviews,
  getServices,
  getHousekeepingTasks,
  getFoodOrders,
  getMaintenanceRequests,
} from '../services/api';

// Enhanced Types to match new models
export interface Room {
  id: string;
  name: string;
  type: string;
  price: number;
  description: string;
  image: string;
  amenities: string[];
  maxGuests: number;
}

export interface Reservation {
  id: string;
  customer_id: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  status: 'pending' | 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled';
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
}

export interface Review {
  id: string;
  customer_id: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Bill {
  id: string;
  reservation_id: string;
  customer_id: string;
  items: BillItem[];
  subtotal: number;
  tax: number;
  total: number;
  advance_payment: number;
  discount: number;
  status: 'unpaid' | 'paid';
  createdAt: string;
}

export interface BillItem {
  description: string;
  amount: number;
}

// ... other types from before
export interface HousekeepingTask {
  id: string;
  roomId: string;
  status: string;
  assignedTo: string;
}

export interface FoodOrder {
  id: string;
  reservation_id: string;
  items: string[];
  status: string;
  createdAt: string;
}

export interface MaintenanceRequest {
  id: string;
  roomId: string;
  description: string;
  status: string;
  reportedAt: string;
}

// Simplified CurrentUser
export interface CurrentUser {
  id: string;
  name: string;
  username: string;
}

export interface Customer {
  id: string;
  name: string;
  username: string;
}

export interface HotelState {
  rooms: Room[];
  reservations: Reservation[];
  services: Service[];
  reviews: Review[];
  bills: Bill[];
  housekeepingTasks: HousekeepingTask[];
  foodOrders: FoodOrder[];
  maintenanceRequests: MaintenanceRequest[];
  customers: Customer[];
  isAdminLoggedIn: boolean;
  isCustomerLoggedIn: boolean;
  currentUser: CurrentUser | null;
  loading: boolean;
}

const initialState: HotelState = {
  rooms: [],
  reservations: [],
  services: [],
  reviews: [],
  bills: [],
  housekeepingTasks: [],
  foodOrders: [],
  maintenanceRequests: [],
  customers: [],
  isAdminLoggedIn: false,
  isCustomerLoggedIn: false,
  currentUser: null,
  loading: true,
};

type HotelAction =
  | { type: 'SET_DATA'; payload: Partial<HotelState> }
  | { type: 'LOGIN_ADMIN'; payload: CurrentUser }
  | { type: 'LOGOUT_ADMIN' }
  | { type: 'LOGIN_CUSTOMER'; payload: CurrentUser }
  | { type: 'LOGOUT_CUSTOMER' }
  | { type: 'UPDATE_RESERVATION_STATUS'; payload: { id: string; status: Reservation['status'] } }
  | { type: 'UPDATE_RESERVATION'; payload: Reservation }
  | { type: 'ADD_RESERVATION'; payload: Reservation }
  | { type: 'ADD_BILL'; payload: Bill }
  | { type: 'UPDATE_BILL'; payload: Bill }
  | { type: 'ADD_REVIEW'; payload: Review }
  | { type: 'ADD_SERVICE'; payload: Service }
  | { type: 'UPDATE_SERVICE'; payload: Service }
  | { type: 'DELETE_SERVICE'; payload: string }
  | { type: 'ADD_ROOM'; payload: Room }
  | { type: 'UPDATE_ROOM'; payload: Room }
  | { type: 'DELETE_ROOM'; payload: string }
  | { type: 'UPDATE_HOUSEKEEPING_STATUS'; payload: { id: string; status: string } }
  | { type: 'UPDATE_FOOD_ORDER_STATUS'; payload: { id: string; status: string } }
  | { type: 'UPDATE_MAINTENANCE_REQUEST_STATUS'; payload: { id: string; status: string } };


const hotelReducer = (state: HotelState, action: HotelAction): HotelState => {
  switch (action.type) {
    case 'SET_DATA':
      return { ...state, ...action.payload, loading: false };
    case 'LOGIN_ADMIN':
      return { ...state, isAdminLoggedIn: true, currentUser: action.payload };
    case 'LOGOUT_ADMIN':
      return { ...state, isAdminLoggedIn: false, currentUser: null };
    case 'LOGIN_CUSTOMER':
      return { ...state, isCustomerLoggedIn: true, currentUser: action.payload };
    case 'LOGOUT_CUSTOMER':
      return { ...state, isCustomerLoggedIn: false, currentUser: null };
    case 'ADD_RESERVATION':
      return { ...state, reservations: [...state.reservations, action.payload] };
    case 'UPDATE_RESERVATION':
      return {
        ...state,
        reservations: state.reservations.map(res =>
          res.id === action.payload.id ? action.payload : res
        ),
      };
    case 'UPDATE_RESERVATION_STATUS':
      return {
        ...state,
        reservations: state.reservations.map(res =>
          res.id === action.payload.id ? { ...res, status: action.payload.status } : res
        ),
      };
    case 'ADD_BILL':
      return { ...state, bills: [...state.bills, action.payload] };
    case 'UPDATE_BILL':
      return {
        ...state,
        bills: state.bills.map(bill =>
          bill.id === action.payload.id ? action.payload : bill
        ),
      };
    case 'ADD_REVIEW':
      return { ...state, reviews: [...state.reviews, action.payload] };
    case 'ADD_SERVICE':
      return { ...state, services: [...state.services, action.payload] };
    case 'UPDATE_SERVICE':
      return {
        ...state,
        services: state.services.map(service =>
          service.id === action.payload.id ? action.payload : service
        ),
      };
    case 'DELETE_SERVICE':
      return {
        ...state,
        services: state.services.filter(service => service.id !== action.payload),
      };
    case 'ADD_ROOM':
      return { ...state, rooms: [...state.rooms, action.payload] };
    case 'UPDATE_ROOM':
      return {
        ...state,
        rooms: state.rooms.map(room =>
          room.id === action.payload.id ? action.payload : room
        ),
      };
    case 'DELETE_ROOM':
      return {
        ...state,
        rooms: state.rooms.filter(room => room.id !== action.payload),
      };
    default:
      return state;
  }
};

const HotelContext = createContext<{
  state: HotelState;
  dispatch: React.Dispatch<HotelAction>;
} | null>(null);

export const HotelProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(hotelReducer, initialState);

  useEffect(() => {
    const fetchData = async () => {
      const results = await Promise.allSettled([
        getRooms(),
        getReservations(),
        getBills(),
        getReviews(),
        getServices(),
        getHousekeepingTasks(),
        getFoodOrders(),
        getMaintenanceRequests(),
        getCustomers(),
      ]);

      const [
        roomsRes,
        reservationsRes,
        billsRes,
        reviewsRes,
        servicesRes,
        housekeepingRes,
        foodOrdersRes,
        maintenanceRes,
        customersRes,
      ] = results;

      const valueOr = <T,>(res: PromiseSettledResult<any>, fallback: T): T => {
        if (res.status === 'fulfilled') return res.value as T;
        console.error('Failed to fetch initial data resource:', res.reason);
        return fallback;
      };

      dispatch({
        type: 'SET_DATA',
        payload: {
          rooms: valueOr<Room[]>(roomsRes, []),
          reservations: valueOr<Reservation[]>(reservationsRes, []),
          bills: valueOr<Bill[]>(billsRes, []),
          reviews: valueOr<Review[]>(reviewsRes, []),
          services: valueOr<Service[]>(servicesRes, []),
          housekeepingTasks: valueOr<HousekeepingTask[]>(housekeepingRes, []),
          foodOrders: valueOr<FoodOrder[]>(foodOrdersRes, []),
          maintenanceRequests: valueOr<MaintenanceRequest[]>(maintenanceRes, []),
          customers: valueOr<Customer[]>(customersRes, []),
          loading: false,
        },
      });
    };

    fetchData();
  }, []);

  return (
    <HotelContext.Provider value={{ state, dispatch }}>
      {state.loading ? <div>Loading...</div> : children}
    </HotelContext.Provider>
  );
};

export const useHotel = () => {
  const context = useContext(HotelContext);
  if (!context) {
    throw new Error('useHotel must be used within a HotelProvider');
  }
  return context;
};