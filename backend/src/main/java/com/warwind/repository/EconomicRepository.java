package com.warwind.repository;

import com.warwind.domain.EconomicRecord;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface EconomicRepository extends MongoRepository<EconomicRecord, String> {
    List<EconomicRecord> findTop20ByOrderByCreatedAtDesc();
}

