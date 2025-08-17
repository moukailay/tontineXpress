package com.tontine.services;

import com.tontine.dtos.GroupJoinRequestDTO;
import com.tontine.dtos.TontineGroupResponseDTO;
import com.tontine.mappers.GroupJoinMapper;
import com.tontine.mappers.TontineGroupMapper;
import com.tontine.models.ApplicationUser;
import com.tontine.models.GroupJoinRequest;
import com.tontine.models.TontineGroup;
import com.tontine.repository.GroupJoinRequestRepository;
import com.tontine.repository.TontineGroupRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.access.AccessDeniedException;

import java.util.*;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TontineGroupServiceTest {

    @Mock
    private TontineGroupRepository tontineGroupRepository;

    @Mock
    private TontineGroupMapper tontineGroupMapper;

    @InjectMocks
    private TontineGroupService tontineGroupService;

    @Mock
    private GroupJoinRequestRepository groupJoinRequestRepository;

    @Mock
    private GroupJoinMapper groupJoinMapper;

    private ApplicationUser admin;
    private ApplicationUser applicant;
    private TontineGroup group;
    private GroupJoinRequest request;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);

        admin = new ApplicationUser();
        admin.setUserId(1L);

        applicant = new ApplicationUser();
        applicant.setUserId(2L);

        group = new TontineGroup();
        group.setGroupId(1L);
        group.setGroupAdmin(admin);

        request = new GroupJoinRequest();
        request.setId(1L);
        request.setApplicant(applicant);
        request.setGroup(group);
        request.setStatus(GroupJoinRequest.RequestStatus.PENDING);
    }

    // Méthode helper dans la classe de test
    private ApplicationUser createTestUser(Long userId) {
        return ApplicationUser.builder()
                .userId(userId)
                .username("testUser" + userId)
                .password("password")
                .email("user" + userId + "@test.com")
                .phoneNumber("+336" + userId)
                .profilePictureUrl(null)
                .build();
    }



    @Test
    void testGetGroupsByUser() {
        Long userId = 1L;

        // Créer des groupes distincts
        TontineGroup adminGroup = new TontineGroup();
        adminGroup.setGroupId(1L); // ID unique
        adminGroup.setName("Admin Group");
        adminGroup.setMembers(new HashSet<>());

        TontineGroup memberGroup = new TontineGroup();
        memberGroup.setGroupId(2L); // ID différent
        memberGroup.setName("Member Group");
        memberGroup.setMembers(new HashSet<>());

        ApplicationUser user = new ApplicationUser();
        user.setUserId(userId);
        memberGroup.getMembers().add(user);

        // Simuler les réponses des repositories (when)
        when(tontineGroupRepository.findByGroupAdmin_UserId(userId)).thenReturn(List.of(adminGroup));
        when(tontineGroupRepository.findByMembersUserId(userId)).thenReturn(List.of(memberGroup));

        // Simuler le mapping et c'est une manière pour moi de tester les dto en meme temps
        TontineGroupResponseDTO adminDto = new TontineGroupResponseDTO();
        adminDto.setTontineGroupResponseId(adminGroup.getGroupId());
        adminDto.setName(adminGroup.getName());

        TontineGroupResponseDTO memberDto = new TontineGroupResponseDTO();
        memberDto.setTontineGroupResponseId(memberGroup.getGroupId());
        memberDto.setName(memberGroup.getName());

        when(tontineGroupMapper.mapToResponseDTO(adminGroup)).thenReturn(adminDto);
        when(tontineGroupMapper.mapToResponseDTO(memberGroup)).thenReturn(memberDto);

        // Appeler la méthode
        List<TontineGroupResponseDTO> result = tontineGroupService.getGroupsByUser(userId);

        // Ajout de journaux pour déboguer
        System.out.println("Groupes retournés : " + result.size());
        result.forEach(dto -> System.out.println("Groupe DTO : " + dto.getName()));

        // then 
        assertEquals(2, result.size(), "Le nombre de groupes retournés est incorrect");
        assertEquals("Admin Group", result.get(0).getName());
        assertEquals("Member Group", result.get(1).getName());
    }

    @Test
    void testGetGroupsByUser_withAdminAndMemberGroups() {
        // Arrange
        Long userId = 1L;

        // Création des utilisateurs
        // Version avec constructeur
        ApplicationUser ali = new ApplicationUser(
                1L,
                "Ali",
                "password",
                "ali@example.com",
                null,    // phoneNumber
                null     // profilePictureUrl
        );

        ApplicationUser otherAdmin = new ApplicationUser(
                7L,
                "OtherAdmin",
                "password",
                "admin@example.com",
                null,    // phoneNumber
                null     // profilePictureUrl
        );
        // Création des groupes avec admin valide
        TontineGroup groupX = new TontineGroup(1L, "Admin Group", ali, new HashSet<>(), 12, 100.0, 5, new ArrayList<>());
        TontineGroup groupY = new TontineGroup(2L, "Member Group 1", otherAdmin, new HashSet<>(), 6, 50.0, 5, new ArrayList<>());
        TontineGroup groupZ = new TontineGroup(3L, "Member Group 2", otherAdmin, new HashSet<>(), 6, 70.0, 5, new ArrayList<>());

        // Configuration des relations
        groupX.addMember(ali); // Ali est admin ET membre de son propre groupe
        groupY.addMember(ali);
        groupZ.addMember(ali);

        // Mock des repositories
        when(tontineGroupRepository.findByGroupAdmin_UserId(userId)).thenReturn(List.of(groupX));
        when(tontineGroupRepository.findByMembersUserId(userId)).thenReturn(List.of(groupY, groupZ));

        // Mock du mapper
        List<TontineGroupResponseDTO> mockDos = List.of(
                createMockDto(groupX),
                createMockDto(groupY),
                createMockDto(groupZ)
        );

        when(tontineGroupMapper.mapToResponseDTO(any(TontineGroup.class)))
                .thenAnswer(invocation -> {
                    TontineGroup group = invocation.getArgument(0);
                    return mockDos.stream()
                            .filter(dto -> dto.getTontineGroupResponseId().equals(group.getGroupId()))
                            .findFirst()
                            .orElseThrow();
                });

        // Act
        List<TontineGroupResponseDTO> result = tontineGroupService.getGroupsByUser(userId);

        // Assert
        assertEquals(3, result.size(), "Devrait retourner 3 groupes combinés");

        Map<Long, String> expectedGroups = Map.of(
                1L, "Admin Group",
                2L, "Member Group 1",
                3L, "Member Group 2"
        );

        result.forEach(dto -> {
            assertTrue(expectedGroups.containsKey(dto.getTontineGroupResponseId()));
            assertEquals(expectedGroups.get(dto.getTontineGroupResponseId()), dto.getName());
            assertNotNull(dto.getAdminId(), "Admin ID manquant pour " + dto.getName());
            assertNotNull(dto.getAdminUsername(), "Admin username manquant pour " + dto.getName());
        });
    }

    private TontineGroupResponseDTO createMockDto(TontineGroup group) {
        TontineGroupResponseDTO dto = new TontineGroupResponseDTO();
        dto.setTontineGroupResponseId(group.getGroupId());
        dto.setName(group.getName());
        dto.setAdminId(group.getGroupAdmin().getUserId());
        dto.setAdminUsername(group.getGroupAdmin().getUsername());
        dto.setMemberUsernames(group.getMembers().stream()
                .map(ApplicationUser::getUsername)
                .collect(Collectors.toSet()));
        return dto;
    }

    // Utilisateur uniquement admin
    @Test
    void testGetGroupsByUser_userIsOnlyAdmin() {
        Long adminId = 1L;
        // Arrange
        TontineGroup adminGroup = new TontineGroup(1L, "Admin Only Group", createTestUser(adminId), new HashSet<>(), 6, 50.0, 5, new ArrayList<>());

        when(tontineGroupRepository.findByGroupAdmin_UserId(adminId)).thenReturn(List.of(adminGroup));
        when(tontineGroupRepository.findByMembersUserId(adminId)).thenReturn(Collections.emptyList());

        when(tontineGroupMapper.mapToResponseDTO(adminGroup)).thenReturn(createMockDto(adminGroup));

        // Act
        List<TontineGroupResponseDTO> result = tontineGroupService.getGroupsByUser(adminId);

        // Assert
        assertEquals(1, result.size());
        assertEquals("Admin Only Group", result.get(0).getName());
        assertEquals(adminId, result.get(0).getAdminId());
    }

    // Utilisateur uniquement membre

    @Test
    void testGetGroupsByUser_userIsOnlyMember() {
        // Arrange
        Long userId = 2L;
        ApplicationUser member = createTestUser(userId); // Utilise le helper
        GroupJoinRequest groupJoinRequest = new GroupJoinRequest();
        TontineGroup memberGroup = new TontineGroup(
                1L,
                "Member Only Group",
                createTestUser(999L), // Admin différent
                new HashSet<>(Set.of(member)), // Ajout du membre
                6,
                50.0,
                9,
                new ArrayList<>()

        );

        when(tontineGroupRepository.findByGroupAdmin_UserId(userId)).thenReturn(Collections.emptyList());
        when(tontineGroupRepository.findByMembersUserId(userId)).thenReturn(List.of(memberGroup));

        // Mock correct du DTO
        TontineGroupResponseDTO mockDto = createMockDto(memberGroup);
        when(tontineGroupMapper.mapToResponseDTO(memberGroup)).thenReturn(mockDto);

        // Act
        List<TontineGroupResponseDTO> result = tontineGroupService.getGroupsByUser(userId);

        // Assert
        assertEquals(1, result.size());
        assertTrue(result.get(0).getMemberUsernames().contains("testUser2")); // Correction du nom
        assertNotEquals(userId, result.get(0).getAdminId());
    }

    //Cas sans aucun groupe
    @Test
    void testGetGroupsByUser_noGroups() {
        // Arrange
        Long userId = 3L;

        when(tontineGroupRepository.findByGroupAdmin_UserId(userId)).thenReturn(Collections.emptyList());
        when(tontineGroupRepository.findByMembersUserId(userId)).thenReturn(Collections.emptyList());

        // Act
        List<TontineGroupResponseDTO> result = tontineGroupService.getGroupsByUser(userId);

        // Assert
        assertTrue(result.isEmpty());
    }

    // Cas avec groupe où l'utilisateur est à la fois admin et membre

    @Test
    void testGetGroupsByUser_userIsBothAdminAndMember() {
        // Arrange
        Long userId = 4L;
        ApplicationUser user = createTestUser(userId);

        // Créer un groupe ou l'utilisateur est admin
        TontineGroup group = new TontineGroup(
                1L,
                "Hybrid Group",
                user,  // admin
                new HashSet<>(),
                6,
                50.0,
                5,
                new ArrayList<>()
        );

        // Ajouter l'utilisateur comme membre (en plus d'être admin)
        group.addMember(user);

        // Mock des repositories
        when(tontineGroupRepository.findByGroupAdmin_UserId(userId)).thenReturn(List.of(group));
        when(tontineGroupRepository.findByMembersUserId(userId)).thenReturn(List.of(group));

        // Configuration du DTO mocké
        TontineGroupResponseDTO mockDto = createMockDto(group);
        when(tontineGroupMapper.mapToResponseDTO(group)).thenReturn(mockDto);

        // Act
        List<TontineGroupResponseDTO> result = tontineGroupService.getGroupsByUser(userId);

        // Assert
        assertEquals(1, result.size(), "Le groupe devrait apparaître une seule fois");
        assertEquals(1, result.get(0).getMemberUsernames().size(), "L'admin ne compte pas comme membre supplémentaire");
        assertTrue(result.get(0).getMemberUsernames().contains(user.getUsername()));
    }
    // Cas avec groupes sans membres

    @Test
    void testGetGroupsByUser_emptyMemberGroups() {
        // Arrange
        Long userId = 5L;
        TontineGroup emptyGroup = new TontineGroup(1L, "Empty Group", createTestUser(userId), new HashSet<>(), 6, 50.0, 6, new ArrayList<>());

        when(tontineGroupRepository.findByGroupAdmin_UserId(userId)).thenReturn(List.of(emptyGroup));
        when(tontineGroupRepository.findByMembersUserId(userId)).thenReturn(Collections.emptyList());

        when(tontineGroupMapper.mapToResponseDTO(emptyGroup)).thenReturn(createMockDto(emptyGroup));

        // Act
        List<TontineGroupResponseDTO> result = tontineGroupService.getGroupsByUser(userId);

        // Assert
        assertEquals(1, result.size());
        assertTrue(result.get(0).getMemberUsernames().isEmpty());
    }

    // Cas avec doublons dans les résultats

    @Test
    void testGetGroupsByUser_duplicateGroups() {
        // Arrange
        Long userId = 6L;
        TontineGroup group = new TontineGroup(1L, "Duplicated Group", createTestUser(userId), new HashSet<>(), 6, 50.0, 7, new ArrayList<>());

        when(tontineGroupRepository.findByGroupAdmin_UserId(userId)).thenReturn(List.of(group, group));
        when(tontineGroupRepository.findByMembersUserId(userId)).thenReturn(List.of(group));

        when(tontineGroupMapper.mapToResponseDTO(group)).thenReturn(createMockDto(group));

        // Act
        List<TontineGroupResponseDTO> result = tontineGroupService.getGroupsByUser(userId);

        // Assert
        assertEquals(1, result.size(), "Devrait dédupliquer les entrées");
    }

    // Cas d'erreur avec null
    @Test
    void testGetGroupsByUser_nullUserId() {
        // Act & Assert
        assertThrows(IllegalArgumentException.class,
                () -> tontineGroupService.getGroupsByUser(null),
                "Devrait rejeter les userId null");
    }




    @Test
    void createGroup() {
    }

    @Test
    void addMembersToGroup() {
    }

    @Test
    void getGroupsByUser() {
    }

    @Test
    void getGroupById() {
    }

    @Test
    void getCurrentUser() {
    }

    @Test
    void deleteGroup() {
    }

    @Test
    void nbGroups() {
    }

    @Test
    void createJoinRequest() {
    }

    @Test
    void getPendingRequests() {
    }
}

