package com.mchakataji.enterprise.controller;

import com.mchakataji.enterprise.dto.MarketplaceDtos.ApplicationView;
import com.mchakataji.enterprise.dto.MarketplaceDtos.BookingView;
import com.mchakataji.enterprise.dto.MarketplaceDtos.IdResponse;
import com.mchakataji.enterprise.dto.MarketplaceDtos.ProviderBookingDto;
import com.mchakataji.enterprise.dto.MarketplaceDtos.ServiceRequestDto;
import com.mchakataji.enterprise.dto.MarketplaceDtos.TenderApplicationDto;
import com.mchakataji.enterprise.model.*;
import com.mchakataji.enterprise.repository.*;
import java.security.Principal;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class MarketplaceController {
    private final ServiceCategoryRepository services;
    private final ProviderProfileRepository providers;
    private final TenderRepository tenders;
    private final ServiceRequestRepository serviceRequests;
    private final TenderApplicationRepository tenderApplications;
    private final ProviderBookingRepository providerBookings;
    private final UserRepository users;

    public MarketplaceController(
            ServiceCategoryRepository services,
            ProviderProfileRepository providers,
            TenderRepository tenders,
            ServiceRequestRepository serviceRequests,
            TenderApplicationRepository tenderApplications,
            ProviderBookingRepository providerBookings,
            UserRepository users
    ) {
        this.services = services;
        this.providers = providers;
        this.tenders = tenders;
        this.serviceRequests = serviceRequests;
        this.tenderApplications = tenderApplications;
        this.providerBookings = providerBookings;
        this.users = users;
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("ok");
    }

    @GetMapping("/services")
    public List<ServiceCategory> listServices() {
        return services.findAll();
    }

    /** Returns only providers who are not currently booked. */
    @GetMapping("/providers")
    public List<ProviderProfile> listProviders() {
        return providers.findAll().stream()
                .filter(p -> !p.isBooked())
                .toList();
    }

    @GetMapping("/providers/{id}")
    public ProviderProfile getProvider(@PathVariable Long id) {
        return providers.findById(id).orElseThrow();
    }

    @GetMapping("/tenders")
    public List<Tender> listTenders() {
        return tenders.findAll();
    }

    @GetMapping("/tenders/{id}")
    public Tender getTender(@PathVariable Long id) {
        return tenders.findById(id).orElseThrow();
    }

    @PostMapping("/requests")
    public IdResponse createRequest(@RequestBody ServiceRequestDto dto, Principal principal) {
        User user = currentUser(principal);
        ServiceRequest request = new ServiceRequest();
        request.setUser(user);
        request.setService(dto.service());
        request.setLocation(dto.location());
        request.setBudget(dto.budget());
        request.setSchedule(dto.schedule());
        request.setDetails(dto.details());
        return new IdResponse(serviceRequests.save(request).getId());
    }

    @PostMapping("/tenders/{id}/applications")
    public IdResponse applyForTender(
            @PathVariable Long id,
            @RequestBody TenderApplicationDto dto,
            Principal principal) {
        User user = currentUser(principal);
        Tender tender = tenders.findById(id).orElseThrow();
        TenderApplication application = new TenderApplication();
        application.setUser(user);
        application.setTender(tender);
        application.setCompanyName(dto.companyName());
        application.setContact(dto.contact());
        application.setBidAmount(dto.bidAmount());
        application.setNotes(dto.notes());
        return new IdResponse(tenderApplications.save(application).getId());
    }

    @PostMapping("/providers/{id}/bookings")
    public IdResponse bookProvider(
            @PathVariable Long id,
            @RequestBody ProviderBookingDto dto,
            Principal principal) {
        User user = currentUser(principal);
        ProviderProfile provider = providers.findById(id).orElseThrow();
        ProviderBooking booking = new ProviderBooking();
        booking.setUser(user);
        booking.setProvider(provider);
        booking.setService(dto.service());
        booking.setLocation(dto.location());
        booking.setSchedule(dto.schedule());
        providerBookings.save(booking);
        provider.setBooked(true);
        providers.save(provider);
        return new IdResponse(booking.getId());
    }

    /**
     * Customer: sees bookings they placed.
     * Provider: sees bookings placed for their profile (matched by userId on ProviderProfile).
     */
    @GetMapping("/bookings/mine")
    public List<BookingView> myBookings(Principal principal) {
        User user = currentUser(principal);
        List<ProviderBooking> list;
        if (user.getRole() == UserRole.PROVIDER) {
            list = providerBookings.findByProvider_UserId(user.getId());
        } else {
            list = providerBookings.findByUser_Email(user.getEmail());
        }
        return list.stream().map(b -> new BookingView(
                b.getId(),
                b.getProvider().getName(),
                b.getUser().getName(),
                b.getUser().getEmail(),
                b.getService(),
                b.getLocation(),
                b.getSchedule(),
                b.getStatus(),
                b.getCreatedAt().toString()
        )).toList();
    }

    /**
     * Customer/Supplier: sees applications they submitted.
     * Provider/Admin (as tender publisher): sees applications for their tenders (matched by publisherId on Tender).
     */
    @GetMapping("/applications/mine")
    public List<ApplicationView> myApplications(Principal principal) {
        User user = currentUser(principal);
        List<TenderApplication> list;
        boolean isPublisher = user.getRole() == UserRole.PROVIDER || user.getRole() == UserRole.ADMIN;
        if (isPublisher) {
            list = tenderApplications.findByTender_PublisherId(user.getId());
        } else {
            list = tenderApplications.findByUser_Email(user.getEmail());
        }
        return list.stream().map(a -> new ApplicationView(
                a.getId(),
                a.getTender().getId(),
                a.getTender().getTitle(),
                a.getTender().getOrganization(),
                a.getUser().getName(),
                a.getUser().getEmail(),
                a.getCompanyName(),
                a.getContact(),
                a.getBidAmount(),
                a.getNotes(),
                a.getStatus(),
                a.getCreatedAt().toString()
        )).toList();
    }

    private User currentUser(Principal principal) {
        return users.findByEmail(principal.getName()).orElseThrow();
    }
}
