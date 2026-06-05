package com.mchakataji.enterprise.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "tenders")
public class Tender {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String organization;

    @Column(nullable = false)
    private String category;

    private String budget;
    private LocalDate deadline;
    private String location;

    @Column(name = "publisher_id")
    private Long publisherId;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getOrganization() { return organization; }
    public void setOrganization(String organization) { this.organization = organization; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getBudget() { return budget; }
    public void setBudget(String budget) { this.budget = budget; }
    public LocalDate getDeadline() { return deadline; }
    public void setDeadline(LocalDate deadline) { this.deadline = deadline; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public Long getPublisherId() { return publisherId; }
    public void setPublisherId(Long publisherId) { this.publisherId = publisherId; }
}
