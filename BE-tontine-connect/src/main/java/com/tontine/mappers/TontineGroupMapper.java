package com.tontine.mappers;

import com.tontine.dtos.TontineGroupResponseDTO;
import com.tontine.models.TontineGroup;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.Objects;
import java.util.stream.Collectors;

@Component
public class TontineGroupMapper {

    public TontineGroupResponseDTO mapToResponseDTO(TontineGroup group) {
        if (group == null) {
            System.err.println("Group is null in mapper!");
            return null;
        }

        try {
            System.out.println("Mapping group: " + (group.getName() != null ? group.getName() : "Unnamed Group"));

            TontineGroupResponseDTO dto = new TontineGroupResponseDTO();

            // Propriétés principales
            if (group.getGroupId() == null) {
                System.err.println("Group ID is null for group: " + group.getName());
            }
            if (group.getName() == null) {
                System.err.println("Group name is null for group ID: " + group.getGroupId());
            }
            dto.setTontineGroupResponseId(group.getGroupId());
            dto.setName(Objects.requireNonNullElse(group.getName(), "Unnamed Group"));
            dto.setCycleDuration(group.getCycleDuration());
            dto.setAmountToContribute(group.getAmountToContribute());

            // Membres
            if (group.getMembers() != null && !group.getMembers().isEmpty()) {
                dto.setMemberUsernames(
                        group.getMembers().stream()
                                .map(member -> {
                                    if (member == null) {
                                        System.err.println("Member is null in group: " + group.getName());
                                        return null;
                                    }
                                    if (member.getUsername() == null) {
                                        System.err.println("Member username is null for a member in group: " + group.getName());
                                        return null;
                                    }
                                    return member.getUsername();
                                })
                                .filter(Objects::nonNull)
                                .collect(Collectors.toSet())
                );
            } else {
                System.err.println("Members are null or empty for group: " + group.getName());
                dto.setMemberUsernames(Collections.emptySet());
            }

            // Admin
            if (group.getGroupAdmin() != null) {
                if (group.getGroupAdmin().getUserId() == null) {
                    System.err.println("Admin ID is null for group: " + group.getName());
                }
                if (group.getGroupAdmin().getUsername() == null) {
                    System.err.println("Admin username is null for group: " + group.getName());
                }
                dto.setAdminId(group.getGroupAdmin().getUserId());
                dto.setAdminUsername(group.getGroupAdmin().getUsername());
            } else {
                System.err.println("Admin is null for group: " + group.getName());
            }

            System.out.println("Mapped DTO: " + dto);
            return dto;

        } catch (Exception e) {
            System.err.println("Error while mapping group: " + group.getName());
            e.printStackTrace();
            return null;
        }
    }





}
