package com.mchakataji.enterprise.model;

import jakarta.persistence.*;

@Entity
@Table(name = "services")
public class ServiceCategory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String summary;

    private String estimatedTurnaround;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getEstimatedTurnaround() { return estimatedTurnaround; }
    public void setEstimatedTurnaround(String estimatedTurnaround) { this.estimatedTurnaround = estimatedTurnaround; }
}
