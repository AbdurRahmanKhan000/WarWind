package com.warwind.dto.intelligence;

import com.warwind.domain.SeverityLevel;
import com.warwind.domain.ThreatDomain;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateThreatRequest(
        @NotNull ThreatDomain domain,
        @NotNull SeverityLevel severity,
        @NotBlank @Size(max = 80) String region,
        @NotBlank @Size(max = 80) String country,
        @DecimalMin("-90.0") @DecimalMax("90.0") double latitude,
        @DecimalMin("-180.0") @DecimalMax("180.0") double longitude,
        @DecimalMin("0.1") @DecimalMax("1.0") double confidence,
        @NotBlank @Size(max = 500) String summary
) {
}
