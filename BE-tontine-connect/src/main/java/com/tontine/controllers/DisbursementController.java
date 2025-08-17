package com.tontine.controllers;

import com.tontine.models.Disbursement;
import com.tontine.repository.DisbursementRepository;
import com.tontine.repository.TontineGroupRepository;
import com.tontine.services.DisbursementService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/disbursements")
public class DisbursementController {

    @Autowired
    private DisbursementService disbursementService;

    @Autowired
    private DisbursementRepository disbursementRepository;

    @Autowired
    private TontineGroupRepository tontineGroupRepository;

    @GetMapping("/group/{groupId}")
    public ResponseEntity<List<Disbursement>> getDisbursementsByGroup(@PathVariable Long groupId) {
        List<Disbursement> disbursements = disbursementRepository.findByGroup_GroupId(groupId);
        return ResponseEntity.ok(disbursements);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Disbursement>> getDisbursementsByUser(@PathVariable Long userId) {
        List<Disbursement> disbursements = disbursementRepository.findByBeneficiary_UserId(userId);
        return ResponseEntity.ok(disbursements);
    }

    @PostMapping("/{groupId}/trigger")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> triggerDisbursement(@PathVariable Long groupId) {
        try {
            // Vérifier si tous les membres ont cotisé et effectuer le versement
            // Cette méthode vérifiera les conditions et effectuera le versement si nécessaire
            disbursementService.processPotentialDisbursement(tontineGroupRepository.findById(groupId)
                    .orElseThrow(() -> new IllegalArgumentException("Groupe non trouvé")));

            return ResponseEntity.ok("Traitement du versement déclenché");
        } catch (Exception e) {
            log.error("Erreur lors du déclenchement du versement: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Erreur: " + e.getMessage());
        }
    }

    @PostMapping("/{disbursementId}/process")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> processDisbursement(@PathVariable Long disbursementId) {
        try {
            disbursementService.processDisbursement(disbursementId);
            return ResponseEntity.ok("Versement traité avec succès");
        } catch (Exception e) {
            log.error("Erreur lors du traitement du versement: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Erreur: " + e.getMessage());
        }
    }
}