package com.tontine.services;

import com.tontine.dao.LoginResponseDTO;
import com.tontine.dao.RegistrationDAO;
import com.tontine.models.ApplicationUser;
import com.tontine.models.Role;
import com.tontine.models.TontineGroup;
import com.tontine.repository.RoleRepository;
import com.tontine.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.Set;

@Service
@Transactional
public class AuthenticationService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private TokenService tokenService;

    public ApplicationUser registerUser(RegistrationDAO registrationDAO) {

        if (userRepository.findByUsername(registrationDAO.getUsername()).isPresent()) {
            throw new DataIntegrityViolationException("Ce nom d'utilisateur est déjà utilisé");
        }

        if (userRepository.findByEmail(registrationDAO.getEmail()).isPresent()) {
            throw new DataIntegrityViolationException(" Cette adresse email est déjà utilisée ");
        }

        // Vérification que le numéro de téléphone n'est pas déjà pris
        if (userRepository.findByPhoneNumber((registrationDAO.getPhoneNumber())).isPresent()) {
            throw new DataIntegrityViolationException("Ce numéro de téléphone est déjà utilisé");
        }

        // Encodage du mot de passe
        String encodedPassword = passwordEncoder.encode(registrationDAO.getPassword());

        // Récupération du rôle utilisateur
        Role userRole = roleRepository.findByAuthority("USER".toUpperCase())
                .orElseThrow(() -> new IllegalArgumentException("Role user non trouvé"));

        // Initialisation des autorités avec le rôle utilisateur
        Set<Role> authorities = new HashSet<>();
        authorities.add(userRole);

        // Initialisation de l'utilisateur
        ApplicationUser applicationUser = new ApplicationUser();
        applicationUser.setUsername(registrationDAO.getUsername());
        applicationUser.setPassword(encodedPassword);
        applicationUser.setEmail(registrationDAO.getEmail());
        applicationUser.setPhoneNumber(registrationDAO.getPhoneNumber());
        applicationUser.setProfilePictureUrl(registrationDAO.getProfilePictureUrl());
        applicationUser.setAuthorities(authorities);


        return userRepository.save(applicationUser);
    }


    public LoginResponseDTO loginUser(String username, String password) {
        try {
            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(username, password)
            );


            String token = tokenService.generateJwt(auth);


            ApplicationUser user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));

            // Retourne uniquement les informations nécessaires
            return new LoginResponseDTO(user.getUserId(), token);
        } catch (AuthenticationException e) {
            throw new IllegalArgumentException("Nom d'utilisateur ou mot de passe incorrect");
        }
    }
}
