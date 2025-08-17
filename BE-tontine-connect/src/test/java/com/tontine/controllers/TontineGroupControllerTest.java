package com.tontine.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tontine.dtos.ContributionResponseDTO;
import com.tontine.dtos.GroupJoinRequestDTO;
import com.tontine.dtos.TontineGroupRequestDTO;
import com.tontine.dtos.TontineGroupResponseDTO;
import com.tontine.repository.RoleRepository;
import com.tontine.services.ContributionService;
import com.tontine.services.TontineGroupService;
import com.tontine.mappers.GroupJoinMapper;
import com.tontine.models.ApplicationUser;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.*;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(TontineGroupController.class)
class TontineGroupControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private TontineGroupService tontineGroupService;

    @MockBean
    private ContributionService contributionService;

    @MockBean
    private GroupJoinMapper groupJoinMapper;

    @MockBean
    private RoleRepository roleRepository;

    // Méthode utilitaire pour créer un utilisateur de test
    private ApplicationUser createTestUser() {
        ApplicationUser user = new ApplicationUser();
        user.setUserId(1L);
        user.setUsername("testuser");
        return user;
    }

    // ============================
    // Tests pour POST /groups/create
    // ============================
    @Test
    @WithMockUser
    void testCreateGroup() throws Exception {
        TontineGroupRequestDTO requestDTO = new TontineGroupRequestDTO();
        requestDTO.setName("Groupe Test");
        requestDTO.setCycleDuration(30);
        requestDTO.setAmountToContribute(100.0);
        requestDTO.setAdminId(1L);
        requestDTO.setUserIds(List.of(2L, 3L));

        TontineGroupResponseDTO responseDTO = new TontineGroupResponseDTO();
        responseDTO.setTontineGroupResponseId(1L);
        responseDTO.setName("Groupe Test");

        Mockito.when(tontineGroupService.createGroup(any(TontineGroupRequestDTO.class)))
                .thenReturn(responseDTO);

        mockMvc.perform(post("/groups/create")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDTO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tontineGroupResponseId", is(1)))
                .andExpect(jsonPath("$.name", is("Groupe Test")));
    }

    // ============================
    // Tests pour POST /groups/{groupId}/members/{userId}
    // ============================
    @Test
    @WithMockUser
    void testAddMember() throws Exception {
        Long groupId = 1L;
        Long userId = 2L;

        TontineGroupResponseDTO responseDTO = new TontineGroupResponseDTO();
        responseDTO.setTontineGroupResponseId(groupId);
        responseDTO.setName("Groupe Test");

        Mockito.when(tontineGroupService.addMembersToGroup(groupId, userId))
                .thenReturn(responseDTO);

        mockMvc.perform(post("/groups/{groupId}/members/{userId}", groupId, userId)
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tontineGroupResponseId", is(1)))
                .andExpect(jsonPath("$.name", is("Groupe Test")));
    }


    // ============================
    // Tests pour POST /groups/{groupId}/contribute
    // ============================
    @Test
    @WithMockUser
    void testContributeToGroup() throws Exception {
        Long groupId = 1L;

        // Utilisation d'une Map pour simuler un ContributionRequestDTO avec des données factices
        Map<String, Object> contributionRequestDTO = new HashMap<>();
        contributionRequestDTO.put("amount", 100);
        contributionRequestDTO.put("description", "Contribution test");

        ContributionResponseDTO responseDTO = new ContributionResponseDTO();
        // Configurez les champs de responseDTO selon votre modèle

        Mockito.when(contributionService.contributeToGroup(eq(groupId), any()))
                .thenReturn(responseDTO);

        mockMvc.perform(post("/groups/{groupId}/contribute", groupId)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(contributionRequestDTO)))
                .andExpect(status().isOk());
    }


    // ============================
    // Tests pour GET /groups/users/{userId}/contributions
    // ============================
    @Test
    @WithMockUser
    void testGetUserContributions() throws Exception {
        Long userId = 1L;
        ContributionResponseDTO dto = new ContributionResponseDTO();
        // Configurez les champs de dto

        Mockito.when(contributionService.getUserContributions(userId))
                .thenReturn(List.of(dto));

        mockMvc.perform(get("/groups/users/{userId}/contributions", userId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));
    }

    // ============================
    // Tests pour GET /groups/users/{userId}/contributions/total
    // ============================
    @Test
    @WithMockUser
    void testGetTotalContributions() throws Exception {
        Long userId = 1L;
        double total = 250.0;

        Mockito.when(contributionService.getTotalContributions(userId))
                .thenReturn(total);

        mockMvc.perform(get("/groups/users/{userId}/contributions/total", userId))
                .andExpect(status().isOk())
                .andExpect(content().string(String.valueOf(total)));
    }

    // ============================
    // Tests pour GET /groups/{groupId}/users/{userId}/remaining
    // ============================
    @Test
    @WithMockUser
    void testGetRemainingAmountToContribute() throws Exception {
        Long groupId = 1L;
        Long userId = 1L;
        double remaining = 50.0;

        Mockito.when(contributionService.getRemainingAmountToContribute(groupId, userId))
                .thenReturn(remaining);

        // Appel de l'URI effective : "/groups/groups/{groupId}/users/{userId}/remaining"
        mockMvc.perform(get("/groups/groups/{groupId}/users/{userId}/remaining", groupId, userId))
                .andExpect(status().isOk())
                .andExpect(content().string(String.valueOf(remaining)));
    }


    // ============================
    // Tests pour GET /groups/{groupId}/contributions (avec paramètres startDate et endDate)
    // ============================
    @Test
    @WithMockUser
    void testGetContributionsByGroupAndDateRange() throws Exception {
        Long groupId = 1L;
        LocalDate startDate = LocalDate.of(2025, 1, 1);
        LocalDate endDate = LocalDate.of(2025, 1, 31);
        ContributionResponseDTO dto = new ContributionResponseDTO();
        // Configurez dto

        Mockito.when(contributionService.getContributionsByGroupAndDateRange(groupId, startDate, endDate))
                .thenReturn(List.of(dto));

        mockMvc.perform(get("/groups/{groupId}/contributions", groupId)
                        .param("startDate", startDate.toString())
                        .param("endDate", endDate.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));
    }

    // ============================
    // Tests pour GET /groups/users/{userId}/recent-contributions
    // ============================
    @Test
    @WithMockUser
    void testGetRecentContributions() throws Exception {
        Long userId = 1L;
        int limit = 5;
        ContributionResponseDTO dto = new ContributionResponseDTO();
        // Configurez dto

        Mockito.when(contributionService.getRecentContributionsByUser(userId, limit))
                .thenReturn(List.of(dto));

        mockMvc.perform(get("/groups/users/{userId}/recent-contributions", userId)
                        .param("limit", String.valueOf(limit)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));
    }

    // ============================
    // Tests pour GET /groups/my-groups
    // ============================
    @Test
    @WithMockUser
    void testGetMyGroups() throws Exception {
        Long currentUserId = 1L;
        TontineGroupResponseDTO dto = new TontineGroupResponseDTO();
        dto.setTontineGroupResponseId(1L);
        dto.setName("Groupe Test");

        Mockito.when(tontineGroupService.getCurrentUser(any()))
                .thenReturn(currentUserId);
        Mockito.when(tontineGroupService.getGroupsByUser(currentUserId))
                .thenReturn(List.of(dto));

        mockMvc.perform(get("/groups/my-groups"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].tontineGroupResponseId", is(1)))
                .andExpect(jsonPath("$[0].name", is("Groupe Test")));
    }

    // ============================
    // Tests pour GET /groups/{groupId}
    // ============================
    @Test
    @WithMockUser
    void testGetGroupById_Found() throws Exception {
        Long groupId = 1L;
        TontineGroupResponseDTO dto = new TontineGroupResponseDTO();
        dto.setTontineGroupResponseId(groupId);
        dto.setName("Groupe Test");

        Mockito.when(tontineGroupService.getGroupById(groupId))
                .thenReturn(Optional.of(dto));

        mockMvc.perform(get("/groups/{groupId}", groupId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tontineGroupResponseId", is(1)))
                .andExpect(jsonPath("$.name", is("Groupe Test")));
    }


    @Test
    @WithMockUser
    void testGetGroupById_NotFound() throws Exception {
        Long groupId = 999L;

        Mockito.when(tontineGroupService.getGroupById(groupId))
                .thenReturn(Optional.empty());

        mockMvc.perform(get("/groups/{groupId}", groupId))
                .andExpect(status().isNotFound());
    }

    // ============================
    // Tests pour DELETE /groups/{id}
    // ============================
    @Test
    @WithMockUser
    void testDeleteGroup_Success() throws Exception {
        Long groupId = 1L;

        Mockito.doNothing().when(tontineGroupService).deleteGroup(groupId);

        mockMvc.perform(delete("/groups/{id}", groupId)
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(content().string("Le groupe a été supprimé avec succès."));
    }

    @Test
    @WithMockUser
    void testDeleteGroup_Error() throws Exception {
        Long groupId = 1L;
        String errorMessage = "Erreur lors de la suppression";

        Mockito.doThrow(new RuntimeException(errorMessage))
                .when(tontineGroupService).deleteGroup(groupId);

        mockMvc.perform(delete("/groups/{id}", groupId)
                        .with(csrf()))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(errorMessage));
    }

    // ============================
    // Tests pour GET /groups/{userId}/groups-count
    // ============================
    @Test
    @WithMockUser
    void testGetActiveGroupsCount() throws Exception {
        Long userId = 1L;
        int count = 3;

        Mockito.when(tontineGroupService.nbGroups(userId))
                .thenReturn(count);

        mockMvc.perform(get("/groups/{userId}/groups-count", userId))
                .andExpect(status().isOk())
                .andExpect(content().string(String.valueOf(count)));
    }

    // ============================
    // Tests pour POST /groups/{groupId}/join-request/{userId}
    // ============================
    @Test
    @WithMockUser
    void testJoinGroup_Success() throws Exception {
        Long groupId = 1L;
        Long userId = 2L;

        Mockito.doNothing().when(tontineGroupService).createJoinRequest(groupId, userId);

        mockMvc.perform(post("/groups/{groupId}/join-request/{userId}", groupId, userId)
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(content().string("Utilisateur ajouté au groupe avec succès"));

        Mockito.verify(tontineGroupService).createJoinRequest(groupId, userId);
    }

    @Test
    @WithMockUser
    void testJoinGroup_GroupNotFound() throws Exception {
        Long invalidGroupId = 999L;
        Long userId = 1L;

        Mockito.doThrow(new EntityNotFoundException("Groupe introuvable"))
                .when(tontineGroupService).createJoinRequest(invalidGroupId, userId);

        mockMvc.perform(post("/groups/{groupId}/join-request/{userId}", invalidGroupId, userId)
                        .with(csrf()))
                .andExpect(status().isNotFound());
    }

    // ============================
    // Tests pour PATCH /groups/join-requests/{requestId}
    // ============================
    @Test
    @WithMockUser
    void testProcessJoinRequest_Approve() throws Exception {
        Long requestId = 1L;
        ApplicationUser admin = createTestUser();

        mockMvc.perform(patch("/groups/join-requests/{requestId}", requestId)
                        .with(csrf())
                        .param("approve", "true")
                        .with(user(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", is("Demande approuvée")))
                .andExpect(jsonPath("$.processedAt", notNullValue()));
    }

    @Test
    @WithMockUser
    void testProcessJoinRequest_Reject() throws Exception {
        Long requestId = 1L;
        ApplicationUser admin = createTestUser();

        mockMvc.perform(patch("/groups/join-requests/{requestId}", requestId)
                        .with(csrf())
                        .param("approve", "false")
                        .with(user(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", is("Demande rejetée")))
                .andExpect(jsonPath("$.processedAt", notNullValue()));
    }

    // ============================
    // Tests pour GET /groups/{groupId}/pending-requests
    // ============================

}
