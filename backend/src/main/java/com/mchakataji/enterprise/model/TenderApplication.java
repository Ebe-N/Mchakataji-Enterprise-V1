package com.mchakataji.enterprise.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "tender_applications")
public class TenderApplication {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private Tender tender;

    @ManyToOne(optional = false)
    private User user;

    @Column(nullable = false)
    private String companyName;

    @Column(nullable = false)
    private String contact;

    private String bidAmount;

    @Column(columnDefinition = "TEXT")
    private String notes;

    private String status = "submitted";
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Tender getTender() { return tender; }
    public void setTender(Tender tender) { this.tender = tender; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getContact() { return contact; }
    public void setContact(String contact) { this.contact = contact; }
    public String getBidAmount() { return bidAmount; }
    public void setBidAmount(String bidAmount) { this.bidAmount = bidAmount; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
