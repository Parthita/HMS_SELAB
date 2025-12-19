import { Customer } from '../context/HotelContext';

export const getCustomerName = (customerId: string, customers: Customer[]) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? customer.name : 'Unknown';
};
