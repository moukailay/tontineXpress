package com.tontine.controllers;

import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.net.Webhook;
import com.tontine.dtos.PaymentRequestDTO;
import com.tontine.models.ApplicationUser;
import com.tontine.models.Payment;
import com.tontine.models.PaymentStatusEnum;
import com.tontine.models.TontineGroup;
import com.tontine.repository.PaymentRepository;
import com.tontine.repository.TontineGroupRepository;
import com.tontine.repository.UserRepository;
import com.tontine.services.PaymentService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
    @RequestMapping("/payement")
    @Slf4j
    public class PaymentController {

        @Autowired
        private PaymentService paymentService;

        @Autowired
        private PaymentRepository paymentRepository;

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private TontineGroupRepository groupRepository;

        @Value("${stripe.webhook.secret}")
        private String endpointSecret;

        /**
         * Endpoint pour créer un PaymentIntent avec Stripe.
         *
         * @param request La demande de paiement contenant les détails nécessaires.
         * @return La réponse contenant le clientSecret pour le frontend Stripe.
         */
        @PostMapping("/create-payment-intent")
        public ResponseEntity<?> createPaymentIntent(@RequestBody PaymentRequestDTO request) {
            try {
                // Récupérer le username depuis le JWT
                Authentication auth = SecurityContextHolder.getContext().getAuthentication();
                String username = auth.getName();
                log.info("Création d'un PaymentIntent pour l'utilisateur: {}", username);

                String clientSecret = paymentService.createPaymentIntent(request, username);

                Map<String, String> responseData = new HashMap<>();
                responseData.put("clientSecret", clientSecret);

                log.debug("PaymentIntent créé avec clientSecret: {}", clientSecret);
                return ResponseEntity.ok(responseData);

            } catch (DataIntegrityViolationException | StripeException e) {
                log.error("Erreur lors de la création du PaymentIntent: {}", e.getMessage());
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Un paiement similaire existe déjà.", e);
            }
        }

        /**
         * Endpoint pour gérer les webhooks Stripe.
         *
         * @param sigHeader L'en-tête de signature Stripe pour vérification.
         * @param payload   Le corps de la requête contenant les détails de l'événement.
         * @return Une réponse indiquant le statut du traitement.
         */
        @PostMapping("/webhook")
        public ResponseEntity<String> handleStripeWebhook(
                @RequestHeader("Stripe-Signature") String sigHeader,
                @RequestBody String payload
        ) {
            Event event;
            try {
                event = Webhook.constructEvent(payload, sigHeader, endpointSecret);
                log.info("Webhook reçu: {}", event.getType());
            } catch (SignatureVerificationException e) {
                log.warn("Échec de la vérification de la signature du webhook: {}", e.getMessage());
                return ResponseEntity.badRequest().body("Signature verification failed");
            }

            // Traitement des événements
            switch (event.getType()) {
                case "payment_intent.succeeded":
                    log.info("Événement 'payment_intent.succeeded' détecté.");
                    handlePaymentIntentSucceeded(event);
                    break;
                case "payment_intent.payment_failed":
                    log.info("Événement 'payment_intent.payment_failed' détecté.");
                    handlePaymentIntentFailed(event);
                    break;
                default:
                    log.warn("Événement non pris en charge: {}", event.getType());
                    // Tu peux ajouter des logs supplémentaires ou des actions ici
                    break;
            }

            return ResponseEntity.ok("ok");
        }

        /**
         * Gère l'événement 'payment_intent.succeeded' de Stripe.
         *
         * @param event L'événement Stripe reçu.
         */
        private void handlePaymentIntentSucceeded(Event event) {
            PaymentIntent pi = (PaymentIntent) event.getDataObjectDeserializer()
                    .getObject()
                    .orElse(null);
            if (pi != null) {
                log.info("PaymentIntent réussi: {}", pi.getId());
                paymentService.markPaymentSucceeded(pi.getId());
                log.debug("PaymentIntent {} marqué comme réussi dans le système.", pi.getId());
            } else {
                log.warn("PaymentIntent non trouvé dans l'événement 'payment_intent.succeeded'.");
            }
        }

        /**
         * Gère l'événement 'payment_intent.payment_failed' de Stripe.
         *
         * @param event L'événement Stripe reçu.
         */
        private void handlePaymentIntentFailed(Event event) {
            PaymentIntent pi = (PaymentIntent) event.getDataObjectDeserializer()
                    .getObject()
                    .orElse(null);
            if (pi != null) {
                log.info("PaymentIntent échoué: {}", pi.getId());
                paymentService.markPaymentFailed(pi.getId());
                log.debug("PaymentIntent {} marqué comme échoué dans le système.", pi.getId());
            } else {
                log.warn("PaymentIntent non trouvé dans l'événement 'payment_intent.payment_failed'.");
            }
        }


        @PostMapping("/process-internal-payment")
        public ResponseEntity<?> processInternalPayment(@RequestBody PaymentRequestDTO request) {
            try {
                // Récupérer le username depuis le JWT
                Authentication auth = SecurityContextHolder.getContext().getAuthentication();
                String username = auth.getName();
                log.info("Traitement d'un paiement interne pour l'utilisateur: {}", username);

                // Récupérer l'utilisateur
                ApplicationUser user = userRepository.findByUsername(username)
                        .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

                // Récupérer le groupe
                TontineGroup group = groupRepository.findById(request.getGroupId())
                        .orElseThrow(() -> new RuntimeException("Groupe non trouvé"));

                // Vérifier que l'utilisateur est membre du groupe
                if (!group.getMembers().contains(user)) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(Map.of("error", "L'utilisateur n'est pas membre de ce groupe"));
                }

                // Créer un paiement directement avec statut SUCCEEDED
                Payment payment = new Payment();
                payment.setAmount(request.getAmount());
                payment.setCurrency(request.getCurrency().toLowerCase());
                payment.setStatus(PaymentStatusEnum.SUCCEEDED);
                payment.setCreatedDate(LocalDateTime.now());
                payment.setUser(user);
                payment.setGroup(group);
                payment.setStripePaymentIntentId("internal-" + UUID.randomUUID().toString());

                // Sauvegarder le paiement
                paymentRepository.save(payment);

                return ResponseEntity.ok(Map.of(
                        "success", true,
                        "message", "Paiement traité avec succès"
                ));
            } catch (Exception e) {
                log.error("Erreur lors du traitement du paiement interne: {}", e.getMessage());
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("error", "Erreur lors du traitement du paiement"));
            }
        }

    }



