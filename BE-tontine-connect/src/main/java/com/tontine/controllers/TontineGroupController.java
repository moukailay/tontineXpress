package com.tontine.controllers;

import com.tontine.dtos.*;
import com.tontine.mappers.GroupJoinMapper;
import com.tontine.models.ApplicationUser;
import com.tontine.models.GroupJoinRequest;
import com.tontine.models.JoinRequestForm;
import com.tontine.repository.UserRepository;
import com.tontine.services.ContributionService;
import com.tontine.services.TontineGroupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;

import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import lombok.extern.slf4j.Slf4j;

import java.security.Principal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;


@Slf4j
@RestController
@RequestMapping("/groups")
@Validated
public class TontineGroupController {
    @Autowired
    private TontineGroupService tontineGroupService;

    @Autowired
    private ContributionService contributionService;

    @Autowired
    private GroupJoinMapper groupJoinMapper;

    @Autowired
    private UserRepository userRepository;




    @PostMapping("/create")
    public ResponseEntity<TontineGroupResponseDTO> createGroup(@RequestBody TontineGroupRequestDTO groupRequestDTO) {
        TontineGroupResponseDTO createdGroup = tontineGroupService.createGroup(groupRequestDTO);
        return ResponseEntity.ok(createdGroup);
    }

    @PostMapping("/{groupId}/members/{userId}")
    public ResponseEntity<TontineGroupResponseDTO> addMember(@PathVariable Long groupId, @PathVariable Long userId) {
        TontineGroupResponseDTO updatedGroup = tontineGroupService.addMembersToGroup(groupId, userId);
        return ResponseEntity.ok(updatedGroup);
    }

    @PostMapping("/{groupId}/contribute")
    public ResponseEntity<ContributionResponseDTO> contributeToGroup(@PathVariable Long groupId,
                                                                     @RequestBody ContributionRequestDTO contributionRequestDTO) {
        ContributionResponseDTO responseDTO = contributionService.contributeToGroup(groupId, contributionRequestDTO);
        return ResponseEntity.ok(responseDTO);
    }

    @GetMapping("/users/{userId}/contributions")
    public ResponseEntity<List<ContributionResponseDTO>> getUserContributions(@PathVariable Long userId) {
        List<ContributionResponseDTO> contributions = contributionService.getUserContributions(userId);
        return ResponseEntity.ok(contributions);
    }

    @GetMapping("/users/{userId}/contributions/total")
    public ResponseEntity<Double> getTotalContributions(@PathVariable Long userId) {
        double total = contributionService.getTotalContributions(userId);
        return ResponseEntity.ok(total);
    }

    @GetMapping("/groups/{groupId}/users/{userId}/remaining")
    public ResponseEntity<Double> getRemainingAmountToContribute(@PathVariable Long groupId, @PathVariable Long userId) {
        double remainingAmount = contributionService.getRemainingAmountToContribute(groupId, userId);
        return ResponseEntity.ok(remainingAmount);

    }

    @GetMapping("/{groupId}/contributions")
    public ResponseEntity<List<ContributionResponseDTO>> getContributionsByGroupAndDateRange(@PathVariable Long groupId,
                                                                                             @RequestParam LocalDate startDate,
                                                                                             @RequestParam LocalDate endDate) {
        List<ContributionResponseDTO> contributions = contributionService.getContributionsByGroupAndDateRange(groupId, startDate, endDate);
        return ResponseEntity.ok(contributions);
    }

    @GetMapping("/users/{userId}/recent-contributions")
    public ResponseEntity<List<ContributionResponseDTO>> getRecentContributions(@PathVariable Long userId,
                                                                                @RequestParam(defaultValue = "5") int limit) {
        List<ContributionResponseDTO> recentContributions = contributionService.getRecentContributionsByUser(userId, limit);
        return ResponseEntity.ok(recentContributions);
    }

    @GetMapping("/my-groups")
    public ResponseEntity<List<TontineGroupResponseDTO>> getMyGroups(Authentication authentication) {
        try {
            Long userId = tontineGroupService.getCurrentUser(authentication); // Pas d'Optional ici
            List<TontineGroupResponseDTO> groups = tontineGroupService.getGroupsByUser(userId);
            return ResponseEntity.ok(groups);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build(); // Retourne 401 si non authentifié
        }
    }

    @GetMapping("/{groupId}")
    public ResponseEntity<TontineGroupResponseDTO> getGroupById(@PathVariable Long groupId) {
        Optional<TontineGroupResponseDTO> group = tontineGroupService.getGroupById(groupId);

        // Retourne 404 si le groupe n'existe pas
        return group.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(null));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteGroup(@PathVariable Long id) {
        try {
            tontineGroupService.deleteGroup(id);
            return ResponseEntity.ok("Le groupe a été supprimé avec succès.");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("{userId}/groups-count")
    public ResponseEntity<Integer> getActiveGroupsCount(@PathVariable Long userId) {
        int count = tontineGroupService.nbGroups(userId);
        return ResponseEntity.ok(count);
    }

    @PostMapping("/{groupId}/join-requests")
    @Operation(summary = "Soumettre une demande d'adhésion")
    public ResponseEntity<GroupJoinRequestDTO> submitJoinRequest(
            @PathVariable Long groupId,
            @RequestBody @Valid JoinRequestForm form) {

        GroupJoinRequest request = tontineGroupService.createJoinRequest(
                groupId,
                form.getUserId()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(groupJoinMapper.toDTO(request));
    }


//    @PatchMapping("/{requestId}")
//    @Operation(summary = "Traiter une demande d'adhésion")
//    public ResponseEntity<GroupJoinRequestDTO> processRequest(
//            @PathVariable Long requestId,
//            @RequestParam @Parameter(description = "Nouveau statut (APPROVED/REJECTED)")
//            GroupJoinRequest.RequestStatus status) {
//
//        GroupJoinRequest request = tontineGroupService.processRequest(requestId, status);
//        return ResponseEntity.ok(groupJoinMapper.toDTO(request));
//    }


    @PatchMapping(value = "/requests/{requestId}", consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> processRequest(
            @PathVariable Long requestId,
            @RequestParam("status") GroupJoinRequest.RequestStatus status,
            Principal principal) {

        try {
            // Appel du service
            GroupJoinRequestDTO updatedRequest = tontineGroupService.processRequest(
                    requestId,
                    status,
                    principal.getName()
            );

            return ResponseEntity.ok(updatedRequest);

        } catch (EntityNotFoundException ex) {
            // Erreur 404 - Ressource non trouvée
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ErrorResponse("NOT_FOUND", ex.getMessage()));

        } catch (AccessDeniedException ex) {
            // Erreur 403 - Accès refusé
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ErrorResponse("FORBIDDEN", ex.getMessage()));

        } catch (IllegalStateException ex) {
            // Erreur 409 - Conflit métier
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new ErrorResponse("CONFLICT", ex.getMessage()));

        } catch (Exception ex) {
            // Fallback pour les erreurs inattendues
            return ResponseEntity.internalServerError()
                    .body(new ErrorResponse("INTERNAL_ERROR", "Erreur inattendue"));
        }
    }

    // ----------------------
    // Gestion des exceptions
    // ----------------------

    /**
     * Intercepte les erreurs de ressource non trouvée
     */
    @ExceptionHandler(EntityNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ResponseEntity<String> handleNotFound(EntityNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ex.getMessage());
    }

    /**
     * Gère les violations des règles de sécurité
     */
    @ExceptionHandler(AccessDeniedException.class)
    @ResponseStatus(HttpStatus.FORBIDDEN)
    public ResponseEntity<String> handleAccessDenied(AccessDeniedException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(ex.getMessage());
    }

    /**
     * Traite les conflits métier (statut invalide, capacité maximale)
     */
    @ExceptionHandler(IllegalStateException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ResponseEntity<String> handleBusinessConflict(IllegalStateException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(ex.getMessage());
    }

    /**
     * Capture les erreurs de paramètre invalide
     */
    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ResponseEntity<String> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ex.getMessage());
    }

//    @PatchMapping("/requests/{requestId}")
//    @PreAuthorize("isAuthenticated()")
//    public ResponseEntity<GroupJoinRequestDTO> processRequest(
//            @PathVariable Long requestId,
//            @RequestParam GroupJoinRequest.RequestStatus status,
//            Principal principal) {
//
//        return ResponseEntity.ok(
//                tontineGroupService.processRequest(requestId, status, principal.getName())
//        );
//    }


    @GetMapping("/admin/join-requests")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Récupère les demandes d'adhésion pour les groupes administrés par l'utilisateur connecté")
    public ResponseEntity<List<GroupJoinRequestDTO>> getManagedGroupRequests(
            @RequestParam("status") GroupJoinRequest.RequestStatus status,
            Principal principal) {

        log.debug("Début traitement des demandes pour l'utilisateur [{}]", principal.getName());

        // 1. Validation du contexte d'authentification
        if (principal == null) { // Cas théoriquement impossible grâce à @PreAuthorize
            log.error("Tentative d'accès non authentifié");
            throw new AccessDeniedException("Accès non autorisé");
        }

        // 2. Récupération de l'utilisateur
        ApplicationUser currentUser = userRepository.findByUsername(principal.getName())
                .orElseThrow(() -> {
                    String message = "Utilisateur non trouvé: " + principal.getName();
                    log.warn(message);
                    return new EntityNotFoundException(message);
                });

        try {
            // 3. Appel au service
            List<GroupJoinRequestDTO> requests = tontineGroupService.getRequestsForAdmin(
                    currentUser.getUserId(),
                    status
            );

            // 4. Logging informatif
            log.info("Récupération de {} demande(s) pour l'admin ID {}", requests.size(), currentUser.getUserId());

            return ResponseEntity.ok(requests);

        } catch (Exception ex) {
            // 5. Gestion générique (pour logging complémentaire)
            log.error("Erreur lors du traitement des demandes pour l'admin ID {} : {}",
                    currentUser.getUserId(),
                    ex.getMessage());
            throw ex; // Propagation à l'exception handler global
        }
    }

    @GetMapping("/search")
    @Operation(summary = "Recherche de groupes par nom")
    public ResponseEntity<List<GroupSearchResult>> searchGroups(
            @RequestParam @NotBlank @Parameter(description = "Terme de recherche") String query) {

        if(query.length() < 2) {
            throw new IllegalArgumentException("La requête doit contenir au moins 2 caractères");
        }

        return ResponseEntity.ok(tontineGroupService.searchGroups(query));
    }

    /**
     * Endpoint pour récupérer l'ordre de passage d'un groupe.
     *
     * @param groupId L'identifiant du groupe.
     * @return Une liste d'OrderPassageDTO pour chaque membre.
     */
    @GetMapping("/{groupId}/order-passage")
    public ResponseEntity<List<OrderPassageDTO>> getOrderPassage(@PathVariable Long groupId) {
        List<OrderPassageDTO> orderPassage = tontineGroupService.getOrderPassageForGroup(groupId);
        return ResponseEntity.ok(orderPassage);
    }

    // Dans TontineGroupController.java

    @GetMapping("/{groupId}/payments/total")
    public ResponseEntity<Double> getTotalPaid(@PathVariable Long groupId) {
        double totalPaid = tontineGroupService.getTotalPaidForGroup(groupId);
        return ResponseEntity.ok(totalPaid);
    }

    @GetMapping("/{groupId}/users/{userId}/payment-status")
    public ResponseEntity<Map<String, Boolean>> checkUserPaymentStatus(
            @PathVariable Long groupId,
            @PathVariable Long userId) {
        boolean hasPaid = tontineGroupService.hasUserPaidForCurrentCycle(groupId, userId);
        return ResponseEntity.ok(Map.of("hasPaid", hasPaid));
    }

}

