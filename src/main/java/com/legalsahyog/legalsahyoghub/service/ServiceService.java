package com.legalsahyog.legalsahyoghub.service;

import com.legalsahyog.legalsahyoghub.entity.Provider;
// Avoid importing the entity `Service` to prevent name clash with Spring's `@Service`
import com.legalsahyog.legalsahyoghub.entity.ServiceCategory;
import com.legalsahyog.legalsahyoghub.repository.ServiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@org.springframework.stereotype.Service
public class ServiceService {
    
    @Autowired
    private ServiceRepository serviceRepository;
    
    public List<com.legalsahyog.legalsahyoghub.entity.Service> getAllServices() {
        return serviceRepository.findAll();
    }
    
    public List<com.legalsahyog.legalsahyoghub.entity.Service> getAvailableServices() {
        return serviceRepository.findAvailableServicesFromVerifiedProviders();
    }
    
    public Optional<com.legalsahyog.legalsahyoghub.entity.Service> getServiceById(@NonNull Long id) {
        return serviceRepository.findById(id);
    }
    
    public List<com.legalsahyog.legalsahyoghub.entity.Service> getServicesByProvider(Provider provider) {
        return serviceRepository.findByProviderAndIsAvailableTrue(provider);
    }
    
    public List<com.legalsahyog.legalsahyoghub.entity.Service> getServicesByCategory(ServiceCategory category) {
        return serviceRepository.findAvailableServicesByCategory(category);
    }
    
    public List<com.legalsahyog.legalsahyoghub.entity.Service> getServicesByPriceRange(BigDecimal minPrice, BigDecimal maxPrice) {
        return serviceRepository.findByPriceRange(minPrice, maxPrice);
    }
    
    public List<com.legalsahyog.legalsahyoghub.entity.Service> getServicesByProviderCity(String city) {
        return serviceRepository.findByProviderCity(city);
    }
    
    public List<com.legalsahyog.legalsahyoghub.entity.Service> searchServicesByKeyword(String keyword) {
        return serviceRepository.findByKeyword(keyword);
    }
    
    public com.legalsahyog.legalsahyoghub.entity.Service createService(@NonNull com.legalsahyog.legalsahyoghub.entity.Service service) {
        return serviceRepository.save(service);
    }
    
    public com.legalsahyog.legalsahyoghub.entity.Service updateService(@NonNull Long id, com.legalsahyog.legalsahyoghub.entity.Service serviceDetails) {
        Optional<com.legalsahyog.legalsahyoghub.entity.Service> serviceOptional = serviceRepository.findById(id);
        if (serviceOptional.isPresent()) {
            com.legalsahyog.legalsahyoghub.entity.Service service = serviceOptional.get();
            service.setTitle(serviceDetails.getTitle());
            service.setDescription(serviceDetails.getDescription());
            service.setPrice(serviceDetails.getPrice());
            service.setDurationMinutes(serviceDetails.getDurationMinutes());
            service.setIsAvailable(serviceDetails.getIsAvailable());
            service.setLanguages(serviceDetails.getLanguages());
            return serviceRepository.save(service);
        }
        throw new RuntimeException("Service not found with id: " + id);
    }
    
    public void deleteService(@NonNull Long id) {
        serviceRepository.deleteById(id);
    }
    
    public com.legalsahyog.legalsahyoghub.entity.Service toggleServiceAvailability(@NonNull Long id) {
        Optional<com.legalsahyog.legalsahyoghub.entity.Service> serviceOptional = serviceRepository.findById(id);
        if (serviceOptional.isPresent()) {
            com.legalsahyog.legalsahyoghub.entity.Service service = serviceOptional.get();
            service.setIsAvailable(!service.getIsAvailable());
            return serviceRepository.save(service);
        }
        throw new RuntimeException("Service not found with id: " + id);
    }
}

