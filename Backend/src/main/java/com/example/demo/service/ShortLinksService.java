package com.example.demo.service;

import com.example.demo.entity.ShortLinks;
import com.example.demo.entity.User;
import com.example.demo.repository.LinksRepository;
import com.example.demo.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;
import lombok.Data;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.security.SecureRandom;
import java.util.Date;
import java.util.List;

@Service
@Data
@AllArgsConstructor
public class ShortLinksService {

    private final UserRepository userRepository;
    private final LinksRepository linksRepository;

    private static final String ALBHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

    private static final int CODE_LENGTH = 7;

    private static final int MAX_ATTEMPTS = 7;

    private static final SecureRandom random = new SecureRandom();

    public List<ShortLinks> getShortLinks(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + username));
        List<ShortLinks> allUserLinks = linksRepository.findByUserUsername(user.getUsername());
        return allUserLinks;
    }

    private String generateCode() {
        StringBuilder code = new StringBuilder();
        for(int i=0;i<CODE_LENGTH;i++) {
            int index = random.nextInt(ALBHABET.length());
            code.append(ALBHABET.charAt(index));
        }
        return code.toString();
    }

    private String generateShortCode() {
        for(int attemp=0;attemp<=MAX_ATTEMPTS;attemp++) {
            String code = generateCode();
            if(!linksRepository.existsByShortCode(code)) {
                return code;
            }
        }
        throw new IllegalStateException("Unable to generate unique short code");
    }

    private String normalizeUrl(String url) {
        if(url == null || url.isBlank()) {
            throw new IllegalArgumentException("URL cannot be null or empty");
        }
        String trimmed = url.trim();

        if(!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
            trimmed = "https://" + trimmed;
        }
        URI uri = URI.create(trimmed);
        if (uri.getScheme() == null || uri.getHost() == null) {
            throw new IllegalArgumentException("Original URL must include scheme and host");
        }
        return trimmed;
    }

    @Transactional
    public ShortLinks recordClick(String shortCode, String username) {
        ShortLinks link = linksRepository.findByShortCodeAndUserUsername(shortCode, username)
                .orElseThrow(() -> new IllegalArgumentException("Short code not found: " + shortCode));
        Long current = link.getClickCount() == null ? 0L : link.getClickCount();
        link.setClickCount(current + 1);
        return linksRepository.save(link);
    }

    public ShortLinks createShortLink(User user, String originalUrl) {
        if (user == null) {
            throw new IllegalArgumentException("User not found");
        }
        String normalizedUrl = normalizeUrl(originalUrl);
        boolean hasUrl = linksRepository.existsByOriginalUrlAndUserUsername(normalizedUrl, user.getUsername());
        if (hasUrl) {
            throw new IllegalArgumentException("User already has a short link for this URL");
        }
        String shortcode = generateShortCode();

        ShortLinks link = ShortLinks.builder()
                .originalUrl(normalizedUrl)
                .shortCode(shortcode)
                .clickCount(0L)
                .createdAt(new Date())
                .user(user)
                .build();
        return linksRepository.save(link);
    }

    public void deleteShortLink(String shortCode, String username) {
        ShortLinks link = linksRepository.findByShortCodeAndUserUsername(shortCode, username)
                .orElseThrow(() -> new IllegalArgumentException("Short code not found: " + shortCode));
        linksRepository.delete(link);
    }
}
