package com.warwind.controller;

import com.warwind.dto.dashboard.CollectionSummary;
import com.warwind.service.MongoAdminService;
import java.util.List;
import org.bson.Document;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/mongo")
public class MongoAdminController {
    private final MongoAdminService mongoAdminService;

    public MongoAdminController(MongoAdminService mongoAdminService) {
        this.mongoAdminService = mongoAdminService;
    }

    @GetMapping("/collections")
    public List<CollectionSummary> collections() {
        return mongoAdminService.collections();
    }

    @GetMapping("/sample/{collectionName}")
    public List<Document> sample(@PathVariable String collectionName, @RequestParam(defaultValue = "5") int limit) {
        return mongoAdminService.sample(collectionName, limit);
    }
}

