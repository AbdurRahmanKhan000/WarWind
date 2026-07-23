package com.warwind;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

@SpringBootApplication
@EnableMongoAuditing
public class WarWindApplication {
    public static void main(String[] args) {
        SpringApplication.run(WarWindApplication.class, args);
    }
}

