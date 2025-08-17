package com.tontine.services;


import com.tontine.dao.DashboardDTO;
import com.tontine.dtos.ContributionResponseDTO;
import com.tontine.models.ApplicationUser;
import com.tontine.repository.TontineGroupRepository;
import com.tontine.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DashboardService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    TontineGroupRepository tontineGroupRepository;

    @Autowired
    ContributionService contributionService;

    public DashboardDTO getUserDashboard(Long userId) {
        ApplicationUser user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));

        // Contributions récentes
        List<ContributionResponseDTO> recentContributions = contributionService.getRecentContributionsByUser(userId, 5);

        // Total des contributions
        double totalInvested = contributionService.getTotalContributions(userId);

        // Nombre de tontines actives
        int activeTontinesCount = tontineGroupRepository.findGroupsByMemberId(userId).size();

        DashboardDTO dashboard = new DashboardDTO();
        dashboard.setUsername(user.getUsername());
        dashboard.setProfilePictureUrl("/default/profile.jpg"); // Placeholder pour la photo
        dashboard.setActiveTontinesCount(activeTontinesCount);
        dashboard.setTotalInvested(totalInvested);
        dashboard.setRecentContributions(recentContributions);

        return dashboard;
    }

}
