package com.example.demo.dto;

import lombok.Data;

@Data
public class ShortenRequest {
    private String username;
    private String originalUrl;
}

