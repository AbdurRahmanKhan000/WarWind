package com.warwind.service;

import com.warwind.dto.dashboard.CollectionSummary;
import java.util.List;
import org.bson.Document;

public interface MongoAdminService {
    List<CollectionSummary> collections();

    List<Document> sample(String collectionName, int limit);
}

