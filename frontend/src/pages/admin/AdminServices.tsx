import React, { useState } from 'react';
import { useHotel, Service } from '../../context/HotelContext';
import { Plus, Edit, Trash2, Eye } from 'lucide-react';
import AddServiceModal from '../../components/AddServiceModal';
import ViewServiceModal from '../../components/ViewServiceModal';
import { deleteService } from '../../services/api';
import './AdminServices.css';

const AdminServices: React.FC = () => {
  const { state, dispatch } = useHotel();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const groupedServices = state.services.reduce((acc, service) => {
    if (!acc[service.category]) {
      acc[service.category] = [];
    }
    acc[service.category].push(service);
    return acc;
  }, {} as Record<string, typeof state.services>);

  const handleDeleteService = async (serviceId: string) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await deleteService(serviceId);
        dispatch({ type: 'DELETE_SERVICE', payload: serviceId });
      } catch (err) {
        console.error('Failed to delete service', err);
        alert('Failed to delete service.');
      }
    }
  };

  const openEditModal = (service: Service) => {
    setSelectedService(service);
    setIsAddModalOpen(true);
  };

  const openViewModal = (service: Service) => {
    setSelectedService(service);
    setIsViewModalOpen(true);
  };

  return (
    <div className="admin-services">
      <div className="services-header">
        <div className="header-content">
          <h1 className="services-title">Service Management</h1>
          <p className="services-subtitle">
            Manage hotel services and amenities
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => {
          setSelectedService(null);
          setIsAddModalOpen(true);
        }}>
          <Plus size={18} />
          Add Service
        </button>
      </div>

      <div className="services-content">
        {Object.entries(groupedServices).map(([category, services]) => (
          <div key={category} className="service-category">
            <h2 className="category-title">{category}</h2>
            <div className="services-grid">
              {services.map((service) => (
                <div key={service.id} className="service-card">
                  <div className="service-header">
                    <h3 className="service-name">{service.name}</h3>
                    <div className="service-price">
                      {service.price > 0 ? `₹${service.price}` : 'Free'}
                    </div>
                  </div>
                  <p className="service-description">{service.description}</p>
                  <div className="service-actions">
                    <button className="btn btn-sm btn-outline" onClick={() => openViewModal(service)}>
                      <Eye size={16} />
                      View
                    </button>
                    <button className="btn btn-sm btn-outline" onClick={() => openEditModal(service)}>
                      <Edit size={16} />
                      Edit
                    </button>
                    <button className="btn btn-sm btn-secondary" onClick={() => handleDeleteService(service.id)}>
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {isAddModalOpen && <AddServiceModal onClose={() => setIsAddModalOpen(false)} service={selectedService} />}
      {isViewModalOpen && selectedService && <ViewServiceModal onClose={() => setIsViewModalOpen(false)} service={selectedService} />}
    </div>
  );
};

export default AdminServices;
