package com.tontine.repository;

import com.tontine.dtos.GroupSearchResult;
import com.tontine.models.TontineGroup;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;


@Repository
public interface TontineGroupRepository extends JpaRepository<TontineGroup, Long> {

    List<TontineGroup> findByMembersUserId(Long userId);

    List<TontineGroup> findByGroupAdmin_UserId(Long userId);

    @Query("SELECT DISTINCT g FROM TontineGroup g JOIN FETCH g.members m WHERE m.id = :userId")
    List<TontineGroup> findGroupsByMemberId(@Param("userId") Long userId);

    void deleteByGroupId(Long groupId);

    @Query("""
        SELECT NEW com.tontine.dtos.GroupSearchResult(
            g.groupId,
            g.name,
            g.amountToContribute,
            g.cycleDuration,
            g.maxMembers,
            SIZE(g.members)
        )
        FROM TontineGroup g
        WHERE LOWER(g.name) LIKE LOWER(CONCAT('%', :query, '%'))
    """)
    List<GroupSearchResult> searchGroups(@Param("query") String query);

}
