package com.tontine.models;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class TontineGroup {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @EqualsAndHashCode.Include
    private Long groupId;

    //@Column(unique = true)
    private String name;

    @ManyToOne
    @JoinColumn(name = "admin_user_id")
    private ApplicationUser groupAdmin;

    @JsonManagedReference
    @ManyToMany(fetch = FetchType.EAGER, cascade = {CascadeType.DETACH, CascadeType.MERGE, CascadeType.PERSIST, CascadeType.REFRESH})
    @JoinTable(
            name = "group_members",
            joinColumns = @JoinColumn(name = "group_id"),
            inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    private Set<ApplicationUser> members = new HashSet<>();

    private int cycleDuration;

    private Double amountToContribute;

   // @Column(nullable = false, columnDefinition = "integer default 10")
    private int maxMembers;


    @OneToMany(mappedBy = "group", cascade = CascadeType.ALL)
    private List<GroupJoinRequest> joinRequests = new ArrayList<>();

    // Méthode pour ajouter une demande
    public void addJoinRequest(GroupJoinRequest request) {
        if (request != null) {
            this.joinRequests.add(request);
            request.setGroup(this);
        }
    }

    public void addMember(ApplicationUser member) {
        if (member != null) {
            this.members.add(member);
            if (member.getGroups() == null) {
                member.setGroups(new HashSet<>());
            }
            member.getGroups().add(this);
        }
    }


}
