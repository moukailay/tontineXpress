package com.tontine.services;

import com.tontine.dtos.*;
import com.tontine.mappers.GroupJoinMapper;
import com.tontine.mappers.TontineGroupMapper;
import com.tontine.models.*;
import com.tontine.repository.GroupJoinRequestRepository;
import com.tontine.repository.PaymentRepository;
import com.tontine.repository.TontineGroupRepository;
import com.tontine.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataRetrievalFailureException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;


import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;


@Slf4j
@Transactional
@Service
public class TontineGroupService {

    private final TontineGroupRepository tontineGroupRepository;
    private final UserRepository userRepository;
    private final TontineGroupMapper tontineGroupMapper;
    private final PaymentRepository paymentRepository;
    private final GroupJoinRequestRepository groupJoinRequestRepository;
    private final GroupJoinMapper groupJoinMapper;
    private final ApplicationEventPublisher applicationEventPublisher;

    @Autowired
    public TontineGroupService(
            TontineGroupRepository tontineGroupRepository,
            TontineGroupMapper tontineGroupMapper,
            UserRepository userRepository,
            PaymentRepository paymentRepository,
            GroupJoinRequestRepository groupJoinRequestRepository,
            GroupJoinMapper groupJoinMapper, ApplicationEventPublisher applicationEventPublisher
    ) {
        this.tontineGroupRepository = tontineGroupRepository;
        this.tontineGroupMapper = tontineGroupMapper;
        this.userRepository = userRepository;
        this.paymentRepository = paymentRepository;
        this.groupJoinRequestRepository = groupJoinRequestRepository;
        this.groupJoinMapper = groupJoinMapper;
        this.applicationEventPublisher = applicationEventPublisher;
    }


    @Transactional
    public TontineGroupResponseDTO createGroup(TontineGroupRequestDTO requestDTO) {
        if (requestDTO.getAdminId() == null) {
            throw new IllegalArgumentException("L'adminId ne peut pas être null.");
        }

        // Récupération de l'admin
        ApplicationUser groupAdmin = userRepository.findById(requestDTO.getAdminId())
                .orElseThrow(() -> new IllegalArgumentException("L'administrateur spécifié est introuvable"));


        // Création du groupe
        TontineGroup group = new TontineGroup();
        group.setName(requestDTO.getName());
        group.setCycleDuration(requestDTO.getCycleDuration());
        group.setAmountToContribute(requestDTO.getAmountToContribute());
        group.setMaxMembers(requestDTO.getMaxMembers());
        group.setGroupAdmin(groupAdmin);

        if (requestDTO.getMaxMembers() <= 0) {
            throw new IllegalArgumentException("maxMembers doit être supérieur à 0");
        }

        // Vérification du nombre initial de membres
        int initialMembers = 1 + (requestDTO.getUserIds() != null ? requestDTO.getUserIds().size() : 0);
        if (initialMembers > requestDTO.getMaxMembers()) {
            throw new IllegalArgumentException("Le nombre de membres initiaux dépasse la capacité du groupe");
        }

        // Ajouter l'admin comme membre du groupe
        group.getMembers().add(groupAdmin);
        groupAdmin.getGroups().add(group); // Lier aussi le groupe à l'admin

        // Ajouter les autres membres au groupe
        if (requestDTO.getUserIds() != null && !requestDTO.getUserIds().isEmpty()) {
            for (Long userId : requestDTO.getUserIds()) {
                ApplicationUser user = userRepository.findById(userId)
                        .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable avec ID : " + userId));

                group.getMembers().add(user); // Ajouter le membre au groupe
                user.getGroups().add(group); // Lier aussi le groupe au membre
            }
        }

        // Sauvegarder le groupe
        TontineGroup savedGroup = tontineGroupRepository.save(group);

        // Vérifier les membres ajoutés pour le debug
        System.out.println("Membres ajoutés au groupe " + group.getName() + ": " +
                group.getMembers().stream().map(ApplicationUser::getUsername).toList());

        // Retourner le DTO de réponse
        return tontineGroupMapper.mapToResponseDTO(savedGroup);
    }


    public TontineGroupResponseDTO addMembersToGroup(Long groupId, Long userId) {
        // Récupération du groupe et de l'utilisateur
        TontineGroup group = tontineGroupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("Groupe introuvable"));

        ApplicationUser user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));

        // Vérifier si l'utilisateur est déjà membre du groupe
        if (group.getMembers().contains(user)) {
            throw new IllegalArgumentException("L'utilisateur est déjà membre de ce groupe");
        }

        // Ajouter l'utilisateur au groupe en utilisant la méthode utilitaire
        group.addMember(user);

        // Sauvegarder le groupe mis à jour
        TontineGroup updatedGroup = tontineGroupRepository.save(group);

        // Mapper le groupe mis à jour en DTO de réponse
        return tontineGroupMapper.mapToResponseDTO(updatedGroup);
    }


    public List<TontineGroupResponseDTO> getGroupsByUser(Long userId) {
        if (userId == null) {
            throw new IllegalArgumentException("L'identifiant de l'utilisateur ne peut pas être null");
        }

        // Récupérer les groupes admin et membres
        List<TontineGroup> adminGroups = tontineGroupRepository.findByGroupAdmin_UserId(userId);
        List<TontineGroup> memberGroups = tontineGroupRepository.findByMembersUserId(userId);

        // Fusionner et filtrer les groupes nulls
//        List<TontineGroup> allGroups = Stream.concat(adminGroups.stream(), memberGroups.stream())
//                .filter(Objects::nonNull)
//                .toList();

        Set<TontineGroup> uniqueGroups = new LinkedHashSet<>();
        uniqueGroups.addAll(adminGroups);
        uniqueGroups.addAll(memberGroups);
        List<TontineGroup> allGroups = new ArrayList<>(uniqueGroups);

        // Mapper les groupes
        List<TontineGroupResponseDTO> dtos = allGroups.stream()
                .map(group -> {
                    TontineGroupResponseDTO dto = tontineGroupMapper.mapToResponseDTO(group);
                    if (dto == null) {
                        System.err.println("Mapped DTO is null for group: " + (group.getName() != null ? group.getName() : "Unnamed Group"));
                    }
                    return dto;
                })
                .filter(Objects::nonNull)
                .collect(Collectors.toList());

        System.out.println("Group DTOs returned: " + dtos.size());
        return dtos;
    }


    public Optional<TontineGroupResponseDTO> getGroupById(Long groupId) {
        return tontineGroupRepository.findById(groupId)
                .map(tontineGroupMapper::mapToResponseDTO);
    }


    public Long getCurrentUser(Authentication authentication) {
        if (authentication.getPrincipal() instanceof Jwt) {
            Jwt jwt = (Jwt) authentication.getPrincipal();
            Long userIdClaim = jwt.getClaim("userId");

            if (userIdClaim == null) {
                throw new IllegalStateException("Claim 'userId' is missing or null");
            }

            try {
                return userIdClaim;
            } catch (NumberFormatException e) {
                throw new IllegalStateException("Invalid format for 'userId' claim: " + userIdClaim, e);
            }
        }

        throw new IllegalStateException("Invalid authentication principal");
    }


    public void deleteGroup(Long groupId) {
        // 1. Vérifier si le groupe existe
        TontineGroup group = tontineGroupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Le groupe avec l'ID " + groupId + " n'existe pas."));

        // 2. Vérifier si tous les paiements sont au statut SUCCEEDED
        boolean allPaymentsSucceeded = paymentRepository.countByGroupAndStatusNot(group, PaymentStatusEnum.SUCCEEDED) == 0;
        if (!allPaymentsSucceeded) {
            throw new RuntimeException("Impossible de supprimer le groupe. Tous les paiements ne sont pas au statut 'SUCCEEDED'.");
        }

        // 3. Supprimer les relations entre les utilisateurs et le groupe
        tontineGroupRepository.deleteByGroupId(groupId);

        // 4. Supprimer les paiements associés au groupe (optionnel, selon vos besoins)
        paymentRepository.deleteByGroup(group);

        // 5. Supprimer le groupe
        tontineGroupRepository.delete(group);
    }

    public int nbGroups(Long userId) {
        List<TontineGroup> groupsWhereUserIsAdmin = tontineGroupRepository.findByGroupAdmin_UserId(userId);
        List<TontineGroup> groupsWhereUserIsMember = tontineGroupRepository.findByMembersUserId(userId);

        // On utilise un Set pour éviter les doublons
        Set<TontineGroup> combinedGroups = new HashSet<>();
        combinedGroups.addAll(groupsWhereUserIsAdmin);
        combinedGroups.addAll(groupsWhereUserIsMember);

        return (int) combinedGroups.stream()
                .filter(Objects::nonNull)
                .count();
    }


    /**
     * Crée une demande d'adhésion à un groupe
     * @param groupId L'ID du groupe.
     * @param userId  L'ID de l'utilisateur qui fait la demande.
     * @return La demande créée.
     * @throws EntityNotFoundException Si le groupe ou l'utilisateur n'est pas trouvé.
     * @throws IllegalStateException   Si la capacité maximale est atteinte ou si une demande est déjà en attente.
     */

    @Transactional
    public GroupJoinRequest createJoinRequest(Long groupId, Long userId) {
        TontineGroup group = tontineGroupRepository.findById(groupId)
                .orElseThrow(() -> new EntityNotFoundException("Groupe non trouvé : " + groupId));

        ApplicationUser user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé : " + userId));

        if (group.getMembers().size() >= group.getMaxMembers()) {
            throw new IllegalStateException("Capacité maximale atteinte");
        }

        if (group.getJoinRequests().stream()
                .anyMatch(req -> req.getApplicant().equals(user) && req.getStatus() == GroupJoinRequest.RequestStatus.PENDING)) {
            throw new IllegalStateException("Demande déjà en attente");
        }

        if (group.getMembers().contains(user)) {
            throw new IllegalStateException("L'utilisateur est déjà membre du groupe");
        }

        GroupJoinRequest request = new GroupJoinRequest();
        request.setGroup(group);
        request.setApplicant(user);
        request.setStatus(GroupJoinRequest.RequestStatus.PENDING);

        return groupJoinRequestRepository.save(request);
    }

    /**
     * Traite une demande d'adhésion à un groupe.
     * @param requestId       L'ID de la demande à traiter.
     * @param status          Le nouveau statut de la demande (APPROVED ou REJECTED).
     * @param currentUsername Le nom d'utilisateur de l'administrateur qui traite la demande.
     * @return Le DTO de la demande mise à jour.
     * @throws EntityNotFoundException Si la demande, le groupe ou l'utilisateur n'est pas trouvé.
     * @throws AccessDeniedException   Si l'utilisateur n'est pas l'administrateur du groupe. */

    @Transactional
    public GroupJoinRequestDTO processRequest(Long requestId,
                                              GroupJoinRequest.RequestStatus status,
                                              String currentUsername) {

        // 1. Récupération des entités avec vérification complète
        GroupJoinRequest request = groupJoinRequestRepository.findById(requestId)
                .orElseThrow(() -> new EntityNotFoundException("Demande introuvable ID: " + requestId));

        TontineGroup group = request.getGroup();
        ApplicationUser currentUser = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé: " + currentUsername));

        // 2. Vérification des droits administrateur
        if (!group.getGroupAdmin().getUserId().equals(currentUser.getUserId())) {
            throw new AccessDeniedException("Seul l'administrateur du groupe peut modifier cette demande");
        }

        // 3. Validation du statut actuel
        if (request.getStatus() != GroupJoinRequest.RequestStatus.PENDING) {
            throw new IllegalStateException("Demande déjà traitée (Statut actuel: " + request.getStatus() + ")");
        }

        // 4. Mise à jour du statut
        request.setStatus(status);

        // 5. Traitement spécifique pour les approbations
        if (status == GroupJoinRequest.RequestStatus.APPROVED) {
            validateGroupCapacity(group);
            addMemberIfNecessary(group, request.getApplicant());
        }

        // 6. Sauvegarde atomique
        GroupJoinRequest updatedRequest = groupJoinRequestRepository.save(request);

        return groupJoinMapper.toDTO(updatedRequest);
    }

    // Méthodes helper encapsulées
    private void validateGroupCapacity(TontineGroup group) {
        if (group.getMembers().size() >= group.getMaxMembers()) {
            throw new IllegalStateException(
                    "Capacité maximale atteinte (" + group.getMaxMembers() + " membres)"
            );
        }
    }

    private void addMemberIfNecessary(TontineGroup group, ApplicationUser user) {
        if (!group.getMembers().contains(user)) {
            group.addMember(user);
            tontineGroupRepository.save(group);

            // Événement pour notification
            applicationEventPublisher.publishEvent(
                    new GroupMembershipEvent(group, user, LocalDateTime.now())
            );
        }
    }


    public List<GroupJoinRequestDTO> getRequestsForAdmin(Long adminId, GroupJoinRequest.RequestStatus statusFilter) {
        // 1. Validation de l'ID admin
        if (adminId == null || adminId <= 0) {
            throw new IllegalArgumentException("ID administrateur de groupe invalide : " + adminId);
        }

        // 2. Vérification de l'existence de l'utilisateur
        ApplicationUser user = userRepository.findById(adminId)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé ID : " + adminId));

        // 3. Vérification qu'il administre au moins un groupe (optionnel)
        List<TontineGroup> administeredGroups = tontineGroupRepository.findByGroupAdmin_UserId(adminId);
        if (administeredGroups.isEmpty()) {
            log.info("L'utilisateur ID {} n'administre aucun groupe", adminId);
            return Collections.emptyList(); // Retourne une liste vide plutôt qu'une exception
        }

        // 4. Exécution de la requête (filtrée automatiquement par les groupes de l'admin)
        List<GroupJoinRequestDTO> requests = groupJoinRequestRepository.findRequestsForAdmin(adminId, statusFilter);

        // 5. Vérification de l'intégrité des données
        if (requests == null) { // Cas improbable mais critique
            throw new DataRetrievalFailureException("Erreur technique lors de la récupération des demandes");
        }

        return requests;
    }

    public List<GroupSearchResult> searchGroups(String query) {
        if (query.length() < 2) {
            throw new IllegalArgumentException("La requête doit contenir au moins 2 caractères");
        }
        return tontineGroupRepository.searchGroups(query);
    }


    /**
     * Récupère l'ordre de passage pour un groupe donné en triant les membres par ordre alphabétique.
     * La date prévue de paiement est calculée à partir de la date actuelle (date de début de la tontine)
     * et du cycleDuration (ex. 15 jours par paiement).
     *
     * @param groupId L'identifiant du groupe.
     * @return Une liste d'OrderPassageDTO pour chaque membre.
     */
    public List<OrderPassageDTO> getOrderPassageForGroup(Long groupId) {
        TontineGroup group = tontineGroupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Groupe non trouvé"));

        // Convertir le set des membres en liste et trier par ordre alphabétique sur username
        List<ApplicationUser> sortedMembers = new ArrayList<>(group.getMembers());
        sortedMembers.sort(Comparator.comparing(ApplicationUser::getUsername, String.CASE_INSENSITIVE_ORDER));

        // Utiliser la date actuelle comme date de début de la tontine
        LocalDateTime baseDate = LocalDateTime.now();
        int cycleDuration = group.getCycleDuration();

        List<OrderPassageDTO> dtos = new ArrayList<>();
        for (int i = 0; i < sortedMembers.size(); i++) {
            ApplicationUser user = sortedMembers.get(i);
            int rank = i + 1;
            // Calcul de la date prévue en fonction du rang
            LocalDateTime scheduledPaymentDate = baseDate.plusDays((long) ((rank - 1) * cycleDuration));

            // Récupérer tous les paiements réussis pour cet utilisateur dans ce groupe
            List<Payment> payments = paymentRepository.findAllByUserAndGroupAndStatus(user, group, PaymentStatusEnum.SUCCEEDED);
            Payment payment = payments.isEmpty() ? null : payments.get(0);

            String paymentStatus;
            if (payment != null) {
                paymentStatus = "Paiement reçu";
            } else if (scheduledPaymentDate.isBefore(LocalDateTime.now())) {
                paymentStatus = "En attente";
            } else {
                paymentStatus = "À venir";
            }

            OrderPassageDTO dto = new OrderPassageDTO();
            dto.setUserId(user.getUserId());
            dto.setUsername(user.getUsername());
            dto.setRank(rank);
            dto.setScheduledPaymentDate(scheduledPaymentDate);
            dto.setPaymentStatus(paymentStatus);

            dtos.add(dto);
        }
        return dtos;
    }

    public double getTotalPaidForGroup(Long groupId) {
        // On vérifie simplement que le groupe existe
        boolean groupExists = tontineGroupRepository.existsById(groupId);
        if (!groupExists) {
            throw new RuntimeException("Groupe non trouvé");
        }

        // Utiliser la nouvelle méthode
        Double total = paymentRepository.sumAmountsByGroupIdAndStatus(groupId, PaymentStatusEnum.SUCCEEDED);

        // Gestion du cas où aucun paiement n'existe
        return total != null ? total : 0.0;
    }

    public boolean hasUserPaidForCurrentCycle(Long groupId, Long userId) {
        TontineGroup group = tontineGroupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Groupe non trouvé"));

        ApplicationUser user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        // Rechercher les paiements SUCCEEDED pour cet utilisateur dans ce groupe
        List<Payment> payments = paymentRepository.findAllByUserAndGroupAndStatus(
                user, group, PaymentStatusEnum.SUCCEEDED);

        // S'il y a au moins un paiement réussi, l'utilisateur a payé
        return !payments.isEmpty();
    }

}
