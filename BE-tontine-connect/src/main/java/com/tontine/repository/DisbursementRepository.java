package com.tontine.repository;

import com.tontine.models.Disbursement;
import com.tontine.models.TontineGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DisbursementRepository extends JpaRepository<Disbursement, Long> {

    boolean existsByGroupAndCycleNumber(TontineGroup group, int cycleNumber);

    List<Disbursement> findByGroup_GroupId(Long groupId);

    List<Disbursement> findByBeneficiary_UserId(Long userId);

    @Query("SELECT d FROM Disbursement d WHERE d.group.groupId = :groupId AND d.cycleNumber = :cycleNumber")
    Disbursement findByGroupAndCycle(@Param("groupId") Long groupId, @Param("cycleNumber") int cycleNumber);
}