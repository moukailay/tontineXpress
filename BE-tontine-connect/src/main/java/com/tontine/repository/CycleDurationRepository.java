package com.tontine.repository;

import com.tontine.models.CycleDuration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CycleDurationRepository extends JpaRepository<CycleDuration, Long> {

}
