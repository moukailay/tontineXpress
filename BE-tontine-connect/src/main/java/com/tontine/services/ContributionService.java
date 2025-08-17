package com.tontine.services;

import com.tontine.dtos.ContributionRequestDTO;
import com.tontine.dtos.ContributionResponseDTO;
import com.tontine.models.*;
import com.tontine.repository.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;


@Slf4j
@Service
public class ContributionService {

    @Autowired
    private ContributionRepository contributionRepository;

    @Autowired
    private TontineGroupRepository tontineGroupRepository;

    @Autowired
    private UserRepository userRepository;



    public ContributionResponseDTO contributeToGroup(Long groupId, ContributionRequestDTO contributionRequestDTO) {
        TontineGroup group = tontineGroupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("Groupe introuvable"));

        ApplicationUser user = userRepository.findById(contributionRequestDTO.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));

        validateContributionFrequency(groupId, contributionRequestDTO.getUserId(), group.getCycleDuration());
        validateRemainingAmount(groupId, contributionRequestDTO.getUserId(), contributionRequestDTO.getAmount(), group.getAmountToContribute());

        Contribution contribution = createContribution(contributionRequestDTO, group, user);
        Contribution savedContribution = contributionRepository.save(contribution);

        return mapToContributionResponseDTO(savedContribution);
    }

    private void validateContributionFrequency(Long groupId, Long userId, int cycleDuration) {
        List<Contribution> previousContributions = contributionRepository.findByGroup_GroupIdAndUser_UserIdOrderByContributionDateDesc(groupId, userId);
        if (!previousContributions.isEmpty()) {
            Contribution lastContribution = previousContributions.get(0);
            long daysSinceLastContribution = ChronoUnit.DAYS.between(lastContribution.getContributionDate(), LocalDate.now());
            if (daysSinceLastContribution < cycleDuration) {
                throw new IllegalArgumentException("La cotisation ne peut être effectuée qu'une fois tous les " + cycleDuration + " jours. Dernière contribution faite il y a " + daysSinceLastContribution + " jours.");
            }
        }
    }

    private void validateRemainingAmount(Long groupId, Long userId, double amount, double amountToContribute) {
        List<Contribution> userContributions = contributionRepository.findByGroup_GroupIdAndUser_UserId(groupId, userId);
        double totalContributed = userContributions.stream()
                .mapToDouble(Contribution::getAmount)
                .sum();
        double remainingAmount = amountToContribute - totalContributed;

        if (amount > remainingAmount) {
            throw new IllegalArgumentException("Le montant de la cotisation dépasse le montant restant à cotiser qui est de " + remainingAmount + " pour ce groupe.");
        }
    }

    private Contribution createContribution(ContributionRequestDTO contributionRequestDTO, TontineGroup group, ApplicationUser user) {
        Contribution contribution = new Contribution();
        contribution.setGroup(group);
        contribution.setUser(user);
        contribution.setAmount(contributionRequestDTO.getAmount());
        contribution.setContributionDate(LocalDate.now());
        return contribution;
    }

    private ContributionResponseDTO mapToContributionResponseDTO(Contribution contribution) {
        ContributionResponseDTO responseDTO = new ContributionResponseDTO();
        responseDTO.setContributionResponseDtoId(contribution.getContributionId());
        responseDTO.setGroupId(contribution.getGroup().getGroupId());
        responseDTO.setUserId(contribution.getUser().getUserId());
        responseDTO.setAmount(contribution.getAmount());
        responseDTO.setContributionDate(contribution.getContributionDate());
        return responseDTO;
    }

    public List<ContributionResponseDTO> getUserContributions(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));

        List<Contribution> contributions = contributionRepository.findByUser_UserId(userId);

        return contributions.stream()
                .map(this::mapToContributionResponseDTO)
                .collect(Collectors.toList());
    }

    public double getTotalContributions(Long userId) {
        return contributionRepository.findByUser_UserId(userId)
                .stream()
                .mapToDouble(Contribution::getAmount)
                .sum();
    }

    public double getRemainingAmountToContribute(Long groupId, Long userId) {
        TontineGroup group = tontineGroupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("Groupe introuvable"));

        double totalContributed = contributionRepository.findByGroup_GroupIdAndUser_UserId(groupId, userId)
                .stream()
                .mapToDouble(Contribution::getAmount)
                .sum();

        return group.getAmountToContribute() - totalContributed;
    }



    public List<ContributionResponseDTO> getContributionsByGroupAndDateRange(Long groupId, LocalDate startDate, LocalDate endDate) {
        List<Contribution> contributions = contributionRepository.findByGroup_GroupIdAndContributionDateBetween(groupId, startDate, endDate);
        return contributions.stream()
                .map(this::mapToContributionResponseDTO)
                .collect(Collectors.toList());
    }

    /** méthode qui renvoie
     *  une liste paginée ou limitée des contributions
     * récentes d'un utilisateur, triées par date décroissante.
     */
    public List<ContributionResponseDTO> getRecentContributionsByUser(Long userId, int limit) {
        List<Contribution> contributions = contributionRepository.findByUser_UserId(userId)
                .stream()
                .sorted((c1, c2) -> c2.getContributionDate().compareTo(c1.getContributionDate())) // Trier par date décroissante
                .limit(limit) // Limiter les résultats
                .toList();

        return contributions.stream()
                .map(this::mapToContributionResponseDTO)
                .collect(Collectors.toList());
    }

    /*
     * Tirage au sort
    */

    // Vérifie si tout le monde a payé pour le cycle en cours
    public boolean allPaid(TontineGroup group, int currentCycleIndex) {
        // champ "cycleNumber" sur Payment
        // nb de Payment SUCCEEDED

        Set<ApplicationUser> members = group.getMembers();
        long nbPaye = 0;
        for (ApplicationUser user : members) {
            // check Payment de user pour le cycle en cours => s'il est SUCCEEDED
        }
        return (nbPaye == members.size());
    }



}