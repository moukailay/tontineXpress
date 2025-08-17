package com.tontine.mappers;

import com.tontine.dtos.GroupJoinRequestDTO;
import com.tontine.models.ApplicationUser;
import com.tontine.models.GroupJoinRequest;
import com.tontine.models.TontineGroup;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
public class GroupJoinMapper {

    // Mapper de Entity à DTO
    public GroupJoinRequestDTO toDTO(GroupJoinRequest request) {
        if (request == null) {
            return null;
        }
        return GroupJoinRequestDTO.builder()
                .requestId(request.getId())
                .applicantUsername(request.getApplicant().getUsername())
                .groupName(request.getGroup().getName())
                .requestDate(request.getRequestDate())
                .status(request.getStatus().toString())
                .currentMembers(request.getGroup().getMembers().size())
                .maxMembers(request.getGroup().getMaxMembers())
                .contributionAmount(request.getGroup().getAmountToContribute())
                .contributionFrequency(request.getGroup().getCycleDuration() + " jours")
                .build();
    }

    // Mapper de DTO à Entity
    public GroupJoinRequest toEntity(GroupJoinRequestDTO dto, ApplicationUser applicant, TontineGroup group) {
        if (dto == null) {
            return null;
        }

        GroupJoinRequest.RequestStatus requestStatus;
        try {
            requestStatus = GroupJoinRequest.RequestStatus.valueOf(dto.getStatus());
        } catch (IllegalArgumentException | NullPointerException e) {
            requestStatus = GroupJoinRequest.RequestStatus.PENDING;
        }

        GroupJoinRequest request = new GroupJoinRequest();
        request.setId(dto.getRequestId());
        request.setApplicant(applicant);
        request.setGroup(group);
        request.setRequestDate(dto.getRequestDate());
        request.setStatus(requestStatus);
        return request;
    }

    public List<GroupJoinRequestDTO> toDTOList(List<GroupJoinRequest> requests) {
        return requests.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }


    private String getUsernameSafely(ApplicationUser user) {
        return Optional.ofNullable(user)
                .map(ApplicationUser::getUsername)
                .orElse("N/A");
    }

    private String getGroupNameSafely(TontineGroup group) {
        return Optional.ofNullable(group)
                .map(TontineGroup::getName)
                .orElse("Groupe supprimé");
    }

    private String getStatusAsString(GroupJoinRequest.RequestStatus status) {
        return Optional.ofNullable(status)
                .map(Enum::toString)
                .orElse("STATUT_INCONNU");
    }
}
