package com.example.demo.repository;

import com.example.demo.entity.ShortLinks;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LinksRepository extends JpaRepository<ShortLinks, Long> {
    Optional<ShortLinks> findByShortCode(String shortCode);
    boolean existsByShortCode(String shortcode);
    List<ShortLinks> findByUserUsername(String username);
    Optional<ShortLinks> findByShortCodeAndUserUsername(String shortCode, String username);
    boolean existsByOriginalUrlAndUserUsername(String originalUrl, String username);
}
