package com.tontine.controllers;

import com.tontine.dao.LoginResponseDTO;
import com.tontine.dao.RegistrationDAO;
import com.tontine.models.ApplicationUser;
import com.tontine.services.AuthenticationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthenticationController {

    @Autowired
    private AuthenticationService authenticationService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegistrationDAO registrationDAO) {
        try {
            if (registrationDAO.getUsername() == null || registrationDAO.getUsername().length() < 2) {
                return ResponseEntity.badRequest().body(Map.of("message", "Le nom doit contenir au moins 2 caractères"));
            }

            if (registrationDAO.getEmail() == null || !registrationDAO.getEmail().matches("^[\\w-.]+@([\\w-]+\\.)+[\\w-]{2,4}$")) {
                return ResponseEntity.badRequest().body(Map.of("message", "Adresse email invalide"));
            }

            if (registrationDAO.getPhoneNumber() == null || !registrationDAO.getPhoneNumber().matches("^\\+[1-9]\\d{1,14}$")) {
                return ResponseEntity.badRequest().body(Map.of("message", "Numéro de téléphone invalide"));
            }

            if (registrationDAO.getPassword() == null ||
                    registrationDAO.getPassword().length() < 8 ||
                    !registrationDAO.getPassword().matches(".*[A-Z].*") ||
                    !registrationDAO.getPassword().matches(".*\\d.*") ||
                    !registrationDAO.getPassword().matches(".*[!@#$%^&*(),.?\":{}|<>].*")) {
                return ResponseEntity.badRequest().body(Map.of("message", "Le mot de passe doit contenir au moins 8 caractères, une majuscule, un chiffre et un caractère spécial"));
            }

            ApplicationUser user = authenticationService.registerUser(registrationDAO);

            // Génère automatiquement un login après inscription réussie
            LoginResponseDTO loginResponse = authenticationService.loginUser(registrationDAO.getUsername(), registrationDAO.getPassword());

            return ResponseEntity.ok(loginResponse);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", "Erreur lors de la connexion: " + e.getMessage()));
        }
    }



    @PostMapping("/login")
    public LoginResponseDTO loginUser(@RequestBody RegistrationDAO body){
        return authenticationService.loginUser(body.getUsername(), body.getPassword());
    }

}
