package com.wedplan;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class WeddingEventManagementApplication {
    public static void main(String[] args) {
        SpringApplication.run(WeddingEventManagementApplication.class, args);
    }
}