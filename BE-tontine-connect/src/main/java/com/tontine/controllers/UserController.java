package com.tontine.controllers;

import com.tontine.dtos.UserResponseDTO;
import com.tontine.models.ApplicationUser;
import com.tontine.services.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/user")
public class UserController {

    @GetMapping("/")
    public String helloFromUserController() {
        return "user access level";
    }

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/search")
    public ResponseEntity<List<UserResponseDTO>> searchUsers(@RequestParam String query) {
        List<UserResponseDTO> users = userService.searchUsers(query);
        return ResponseEntity.ok(users);
    }

    /**
     * Endpoint pour récupérer les rôles de l'utilisateur authentifié.
     * Accessible via GET /user/role
     *
     * @param user L'utilisateur authentifié injecté par Spring Security
     * @return Une liste des rôles sous forme de chaînes (ex : ["ROLE_USER"], ["ROLE_USER", "ROLE_ADMIN"])
     */
    @GetMapping("/role")
    public ResponseEntity<List<String>> getUserRole(@AuthenticationPrincipal ApplicationUser user) {
        if (user == null) {
            // L'utilisateur n'est pas authentifié
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }
        // Récupère les rôles de l'utilisateur et les transforme en liste de chaînes
        List<String> roles = user.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());
        return ResponseEntity.ok(roles);
    }
}
