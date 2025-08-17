package com.tontine.repository;

import com.tontine.models.Contribution;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;


@Repository
public interface ContributionRepository extends CrudRepository<Contribution, Long> {
    List<Contribution> findByGroup_GroupIdAndUser_UserIdOrderByContributionDateDesc(Long groupId, Long userId);
    List<Contribution> findByUser_UserId(Long userId);
    List<Contribution> findByGroup_GroupIdAndUser_UserId(Long groupId, Long userId);
    List<Contribution> findByGroup_GroupIdAndContributionDateBetween(Long groupId, LocalDate startDate, LocalDate endDate);
}


