package com.warwind.repository;

import com.warwind.domain.SimulationLog;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface SimulationLogRepository extends MongoRepository<SimulationLog, String> {
    List<SimulationLog> findTop20ByOrderByCreatedAtDesc();
}

