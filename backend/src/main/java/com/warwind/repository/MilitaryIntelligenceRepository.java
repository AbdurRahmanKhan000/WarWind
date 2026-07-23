package com.warwind.repository;

import com.warwind.domain.MilitaryIntelligenceRecord;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface MilitaryIntelligenceRepository extends MongoRepository<MilitaryIntelligenceRecord, String> {
    List<MilitaryIntelligenceRecord> findTop20ByOrderByCreatedAtDesc();
}

