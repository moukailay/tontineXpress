package com.tontine.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/test")
// Permettre à tous d'accéder à ces endpoints de test
@PreAuthorize("permitAll()")
public class WebSocketTestController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @GetMapping("/send-global")
    public ResponseEntity<String> sendGlobalMessage() {
        Map<String, Object> message = new HashMap<>();
        message.put("title", "Test global");
        message.put("content", "Message de test global");
        message.put("timestamp", LocalDateTime.now().toString());

        messagingTemplate.convertAndSend("/topic/test", message);
        return ResponseEntity.ok("Message global envoyé");
    }

    @GetMapping("/send-user/{username}")
    public ResponseEntity<String> sendUserMessage(@PathVariable String username) {
        Map<String, Object> message = new HashMap<>();
        message.put("title", "Test utilisateur");
        message.put("content", "Message de test pour " + username);
        message.put("timestamp", LocalDateTime.now().toString());

        messagingTemplate.convertAndSendToUser(username, "/queue/notifications", message);
        return ResponseEntity.ok("Message utilisateur envoyé à " + username);
    }
}