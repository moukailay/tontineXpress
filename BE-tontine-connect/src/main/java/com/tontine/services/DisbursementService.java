package com.tontine.services;

import com.tontine.models.*;
import com.tontine.repository.DisbursementRepository;
import com.tontine.repository.PaymentRepository;
import com.tontine.repository.TontineGroupRepository;
import com.tontine.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Slf4j
@Service
public class DisbursementService {

    @Autowired
    private TontineGroupRepository tontineGroupRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DisbursementRepository disbursementRepository;

    /**
     * Vérifie tous les groupes et effectue les versements si tous les membres ont cotisé
     * Cette méthode est exécutée automatiquement toutes les heures
     */
    @Scheduled(fixedRate = 3600000) // Exécution toutes les heures
    public void checkGroupsForDisbursement() {
        log.info("Vérification des groupes pour les versements");
        List<TontineGroup> allGroups = tontineGroupRepository.findAll();

        for (TontineGroup group : allGroups) {
            try {
                processPotentialDisbursement(group);
            } catch (Exception e) {
                log.error("Erreur lors du traitement du versement pour le groupe {}: {}", group.getName(), e.getMessage());
            }
        }
    }

    /**
     * Traite un versement potentiel pour un groupe si les conditions sont remplies
     */
    @Transactional
    public void processPotentialDisbursement(TontineGroup group) {
        // 1. Vérifier si tous les membres ont payé
        boolean allPaid = checkAllMembersPaid(group);

        if (!allPaid) {
            log.debug("Tous les membres du groupe {} n'ont pas encore payé", group.getName());
            return;
        }

        // 2. Déterminer le cycle actuel
        int currentCycle = determineCurrentCycle(group);

        // 3. Vérifier si un versement a déjà été effectué pour ce cycle
        boolean alreadyDisbursed = disbursementRepository.existsByGroupAndCycleNumber(group, currentCycle);
        if (alreadyDisbursed) {
            log.debug("Un versement a déjà été effectué pour le cycle {} du groupe {}", currentCycle, group.getName());
            return;
        }

        // 4. Déterminer le bénéficiaire pour ce cycle
        ApplicationUser beneficiary = determineBeneficiary(group, currentCycle);

        if (beneficiary == null) {
            log.error("Impossible de déterminer le bénéficiaire pour le cycle {} du groupe {}", currentCycle, group.getName());
            return;
        }

        // 5. Calculer le montant total à verser
        double totalAmount = calculateTotalAmount(group);

        // 6. Créer et enregistrer le versement
        createDisbursement(group, beneficiary, totalAmount, currentCycle);

        log.info("Versement de {} $ créé pour le bénéficiaire {} (groupe: {}, cycle: {})",
                totalAmount, beneficiary.getUsername(), group.getName(), currentCycle);
    }

    /**
     * Vérifie si tous les membres ont payé leur cotisation
     */
    private boolean checkAllMembersPaid(TontineGroup group) {
        int memberCount = group.getMembers().size();
        long paymentsCount = paymentRepository.countSuccessfulPaymentsForCurrentCycle(group.getGroupId());
        return paymentsCount >= memberCount;
    }

    /**
     * Détermine le cycle actuel basé sur la date de création du groupe et la durée du cycle
     */
    private int determineCurrentCycle(TontineGroup group) {
        // À implémenter - pour l'instant on retourne 1 pour simplifier
        return 1;
    }

    /**
     * Détermine le bénéficiaire pour un cycle donné en fonction de l'ordre alphabétique
     */
    private ApplicationUser determineBeneficiary(TontineGroup group, int cycleNumber) {
        List<ApplicationUser> sortedMembers = group.getMembers().stream()
                .sorted(Comparator.comparing(ApplicationUser::getUsername))
                .toList();

        // Le bénéficiaire est déterminé par le numéro de cycle (position dans la liste triée)
        // Si le cycle dépasse le nombre de membres, on recommence depuis le début
        int index = (cycleNumber - 1) % sortedMembers.size();
        return sortedMembers.get(index);
    }

    /**
     * Calcule le montant total à verser (somme des cotisations)
     */
    private double calculateTotalAmount(TontineGroup group) {
        return group.getAmountToContribute() * group.getMembers().size();
    }

    /**
     * Crée et enregistre un nouveau versement
     */
    private void createDisbursement(TontineGroup group, ApplicationUser beneficiary, double amount, int cycleNumber) {
        Disbursement disbursement = new Disbursement();
        disbursement.setGroup(group);
        disbursement.setBeneficiary(beneficiary);
        disbursement.setAmount(amount);
        disbursement.setCycleNumber(cycleNumber);
        disbursement.setDisbursementDate(LocalDateTime.now());
        disbursement.setStatus(Disbursement.DisbursementStatus.PENDING);

        disbursementRepository.save(disbursement);
    }

    /**
     * Traite le versement (envoi réel de l'argent via un système de paiement)
     * Dans une implémentation réelle, cette méthode utiliserait Stripe ou un autre service de paiement
     */
    @Transactional
    public void processDisbursement(Long disbursementId) {
        Disbursement disbursement = disbursementRepository.findById(disbursementId)
                .orElseThrow(() -> new IllegalArgumentException("Versement non trouvé"));

        if (disbursement.getStatus() != Disbursement.DisbursementStatus.PENDING) {
            log.warn("Le versement {} a déjà été traité (statut: {})", disbursementId, disbursement.getStatus());
            return;
        }

        try {
            // Ici, on intégrerait la logique réelle de paiement avec Stripe ou autre service
            // Pour l'instant, on simule un succès

            // Mettre à jour le statut du versement
            disbursement.setStatus(Disbursement.DisbursementStatus.PROCESSED);
            disbursementRepository.save(disbursement);

            log.info("Versement {} traité avec succès", disbursementId);
        } catch (Exception e) {
            log.error("Erreur lors du traitement du versement {}: {}", disbursementId, e.getMessage());
            disbursement.setStatus(Disbursement.DisbursementStatus.FAILED);
            disbursementRepository.save(disbursement);
        }
    }
}