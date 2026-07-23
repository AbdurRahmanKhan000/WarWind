package com.warwind.repository;

import com.warwind.domain.CybersecurityRecord;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CybersecurityRepository extends MongoRepository<CybersecurityRecord, String> {
    List<CybersecurityRecord> findTop20ByOrderByCreatedAtDesc();
}

