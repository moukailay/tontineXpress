package com.tontine.repository;

import com.tontine.dtos.GroupJoinRequestDTO;
import com.tontine.models.ApplicationUser;
import com.tontine.models.GroupJoinRequest;
import com.tontine.models.TontineGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GroupJoinRequestRepository extends JpaRepository<GroupJoinRequest, Long> {
    List<GroupJoinRequest> findByGroup_GroupIdAndStatus(Long groupId, GroupJoinRequest.RequestStatus requestStatus);
    boolean existsByGroupAndApplicant(TontineGroup group, ApplicationUser applicant);
    List<GroupJoinRequest> findByApplicantOrderByRequestDateDesc(ApplicationUser applicant);
    List<GroupJoinRequest> findByGroup_GroupId(Long groupId);

    @Query("SELECT r FROM GroupJoinRequest r WHERE r.group.groupId = :groupId")
    List<GroupJoinRequest> findByGroupId(@Param("groupId") Long groupId);

    @Query("SELECT new com.tontine.dtos.GroupJoinRequestDTO( "
            + "r.id, u.username, r.requestDate, g.name, "
            + "CAST(r.status AS string), " // Conversion de l'enum en String
            + "SIZE(g.members), g.maxMembers, g.amountToContribute, "
            + "CONCAT(g.cycleDuration, ' jours')) " // Conversion int → String
            + "FROM GroupJoinRequest r "
            + "JOIN r.group g "
            + "JOIN r.applicant u "
            + "WHERE g.groupAdmin.userId = :adminId "
            + "AND (:status IS NULL OR r.status = :status)")
    List<GroupJoinRequestDTO> findRequestsForAdmin(
            @Param("adminId") Long adminId,
            @Param("status") GroupJoinRequest.RequestStatus status);

}
