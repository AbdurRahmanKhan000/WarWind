package com.warwind.repository;

import com.warwind.domain.ThreatReport;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ThreatReportRepository extends MongoRepository<ThreatReport, String> {
    List<ThreatReport> findTop10ByOrderByCreatedAtDesc();
}

