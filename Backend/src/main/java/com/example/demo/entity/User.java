package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Table(name = "user")
@Entity
@Data
@Builder
public class User {
    public User() {}

    public User(Integer id, String username, String password, List<ShortLinks> links) {
        this.id = id;
        this.username = username;
        this.password = password;
        this.links = links;
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Integer id;
    @Column(unique = true)
    private String username;
    @Column
    private String password;
    @OneToMany(mappedBy = "user")
    @JsonIgnore
    private List<ShortLinks> links;

}
