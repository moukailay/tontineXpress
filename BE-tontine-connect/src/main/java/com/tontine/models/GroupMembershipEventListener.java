package com.tontine.models;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class GroupMembershipEventListener {

    @EventListener
    public void handleGroupMembershipEvent(GroupMembershipEvent event) {
        // Logique de notification ici
        System.out.println("Membre ajouté : " + event.getUser().getUsername());
    }
}
