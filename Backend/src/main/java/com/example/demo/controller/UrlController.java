package com.example.demo.controller;

import com.example.demo.dto.ShortenRequest;
import com.example.demo.dto.ShortenResponse;
import com.example.demo.entity.ShortLinks;
import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.ShortLinksService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@Data
@RequiredArgsConstructor
@RequestMapping("/links")
public class UrlController {

    private final UserRepository userRepository;
    private final ShortLinksService shortLinksService;

    @Value("${app.base-url}")
    private String BaseUrl;

    @PostMapping("/shorten")
    public ResponseEntity<ShortenResponse> getShortLinks(@RequestBody ShortenRequest request) {
        System.out.println("Shorten URL hitted for username: " + request.getUsername() + " and originalUrl: " + request.getOriginalUrl());
        if(request == null || request.getUsername() == null || request.getUsername().isBlank()
                || request.getOriginalUrl() == null || request.getOriginalUrl().isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        User user = userRepository.findByUsername(request.getUsername()).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().build();
        }

        ShortLinks shortLinks = shortLinksService.createShortLink(user, request.getOriginalUrl());

        String shortUrl = String.format("%s/links/%s/%s", BaseUrl, user.getUsername(), shortLinks.getShortCode());

        return ResponseEntity.ok(ShortenResponse.builder()
                .shortCode(shortLinks.getShortCode())
                .shortUrl(shortUrl)
                .originalUrl(shortLinks.getOriginalUrl())
                .build());
    }

    @GetMapping("/{username}")
    public ResponseEntity<List<ShortenResponse>> getUserShortLinks(@PathVariable("username") String username) {
        if(username == null || username.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        List<ShortenResponse> shortLinks = shortLinksService.getShortLinks(username).stream()
                .map(link -> ShortenResponse.builder()
                        .shortCode(link.getShortCode())
                        .originalUrl(link.getOriginalUrl())
                        .shortUrl(String.format("%s/links/%s/%s", BaseUrl, username, link.getShortCode()))
                        .accessCount(link.getClickCount())
                        .createdAt(link.getCreatedAt())
                        .build())
                .toList();
        System.out.println("User Get all Links Url hitted for username: " + username);
        return ResponseEntity.ok(shortLinks);
    }

    @GetMapping("/{username}/{shortCode}")
    public ResponseEntity<Void> redirectToOriginal(@PathVariable("username") String username,
                                                   @PathVariable("shortCode") String shortCode) {
        ShortLinks link = shortLinksService.recordClick(shortCode, username);
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(link.getOriginalUrl()))
                .build();
    }

    @DeleteMapping("/{username}/{shortCode}")
    public ResponseEntity<Void> deleteShortLink(@PathVariable("username") String username,
                                                @PathVariable("shortCode") String shortCode) {
        shortLinksService.deleteShortLink(shortCode, username);
        return ResponseEntity.noContent().build();
    }
}
