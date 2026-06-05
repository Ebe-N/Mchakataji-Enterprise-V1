package com.mchakataji.enterprise.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "provider_bookings")
public class ProviderBooking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private ProviderProfile provider;

    @ManyToOne(optional = false)
    private User user;

    @Column(nullable = false)
    private String service;

    @Column(nullable = false)
    private String location;

    private String schedule;
    private String status = "booked";
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public ProviderProfile getProvider() { return provider; }
    public void setProvider(ProviderProfile provider) { this.provider = provider; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getService() { return service; }
    public void setService(String service) { this.service = service; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getSchedule() { return schedule; }
    public void setSchedule(String schedule) { this.schedule = schedule; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
