package com.warwind.service.impl;

import com.warwind.dto.dashboard.CollectionSummary;
import com.warwind.service.MongoAdminService;
import java.util.ArrayList;
import java.util.List;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Service;

@Service
public class MongoAdminServiceImpl implements MongoAdminService {
    private final MongoTemplate mongoTemplate;

    public MongoAdminServiceImpl(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @Override
    public List<CollectionSummary> collections() {
        List<CollectionSummary> summaries = new ArrayList<>();
        mongoTemplate.getCollectionNames().stream()
                .sorted()
                .forEach(name -> summaries.add(new CollectionSummary(name, mongoTemplate.getCollection(name).countDocuments())));
        return summaries;
    }

    @Override
    public List<Document> sample(String collectionName, int limit) {
        if (collectionName == null || !collectionName.matches("[a-zA-Z0-9_\\-]+")) {
            throw new IllegalArgumentException("Invalid collection name");
        }
        int safeLimit = Math.max(1, Math.min(50, limit));
        return mongoTemplate.getCollection(collectionName).find().limit(safeLimit).into(new ArrayList<>());
    }
}

