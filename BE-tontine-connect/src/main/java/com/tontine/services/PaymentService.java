package com.tontine.services;

import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import com.tontine.dtos.PaymentRequestDTO;
import com.tontine.models.Payment;
import com.tontine.models.PaymentStatusEnum;
import com.tontine.models.TontineGroup;
import com.tontine.models.ApplicationUser;
import com.tontine.repository.PaymentRepository;
import com.tontine.repository.StripePort;
import com.tontine.repository.TontineGroupRepository;
import com.tontine.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Service;


import java.time.LocalDateTime;

@Slf4j
@Service
public class PaymentService {

    @Value("${stripe.secret.key}")
    private String stripeSecretKey;

    private final PaymentRepository paymentRepository;
    private final TontineGroupRepository groupRepository;
    private final UserRepository userRepository;
    private final StripePort stripePort;

    @Autowired
    public PaymentService(PaymentRepository paymentRepository,
                          TontineGroupRepository groupRepository,
                          UserRepository userRepository, StripePort stripePort) {
        this.paymentRepository = paymentRepository;
        this.groupRepository = groupRepository;
        this.userRepository = userRepository;
        this.stripePort = stripePort;
    }

    /**
     * Crée un PaymentIntent Stripe ET persiste un Payment en BDD
     */
    public String createPaymentIntent(PaymentRequestDTO request, String usernameFromJwt) throws StripeException {
        // 1. Récupérer l’utilisateur qui paye (via le username JWT)
        ApplicationUser user = userRepository.findByUsername(usernameFromJwt)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2. Récupérer le groupe concerné
        TontineGroup group = groupRepository.findById(request.getGroupId())
                .orElseThrow(() -> new RuntimeException("Group not found"));

        // 3. Vérifier si l’utilisateur a le droit de payer pour ce groupe
        if (!group.getMembers().contains(user)) {
            throw new RuntimeException("L'utilisateur n'est pas membre de ce groupe.");
        }

        // 4. Vérifier que l’utilisateur n’a pas déjà payé (ou un paiement en cours)
        isUserAlreadyPayed(user, group);

        // 4. Configurer Stripe
        Stripe.apiKey = stripeSecretKey;

        // 5. Convertir le montant en centimes
        long amountInCents = Math.round(request.getAmount() * 100);

        // 6. Créer le PaymentIntent
        PaymentIntent paymentIntent = buildPaymentIntent(request, usernameFromJwt, amountInCents);

        // 7. Persister un Payment en base
        Payment payment = getStripePaymentIntent(request, paymentIntent, user, group);
        paymentRepository.save(payment);

        // 8. Renvoyer le clientSecret
        return paymentIntent.getClientSecret();
    }

    private PaymentIntent buildPaymentIntent(PaymentRequestDTO request, String usernameFromJwt, long amountInCents) throws StripeException {
        PaymentIntentCreateParams createParams = PaymentIntentCreateParams.builder()
                .setAmount(amountInCents)
                .setCurrency(request.getCurrency().toLowerCase())
                .putMetadata("groupId", String.valueOf(request.getGroupId()))
                .putMetadata("username", usernameFromJwt)
                .build();
        return stripePort.createPaymentIntent(createParams);
    }

    private void isUserAlreadyPayed(ApplicationUser user, TontineGroup group) {
        Payment existingPayment = paymentRepository.findByUserAndGroupAndStatus(user, group, PaymentStatusEnum.SUCCEEDED);
        if (existingPayment != null) {
            if (existingPayment.getCreatedDate().isBefore(LocalDateTime.now().minusHours(1))) {
                existingPayment.setStatus(PaymentStatusEnum.FAILED);
                paymentRepository.save(existingPayment);
            } else {
                throw new RuntimeException("Vous avez déjà un paiement en cours pour ce groupe.");
            }
        }
    }

    private static Payment getStripePaymentIntent(PaymentRequestDTO request, PaymentIntent paymentIntent, ApplicationUser user, TontineGroup group) {
        Payment payment = new Payment();
        payment.setStripePaymentIntentId(paymentIntent.getId());
        payment.setStripeClientSecret(paymentIntent.getClientSecret());
        payment.setAmount(request.getAmount());
        payment.setCurrency(request.getCurrency().toLowerCase());
        payment.setStatus(PaymentStatusEnum.PENDING); // Changer SUCCEEDED en PENDING
        payment.setCreatedDate(LocalDateTime.now());
        payment.setUser(user);
        payment.setGroup(group);
        return payment;
    }

    /**
     * Méthode pour mettre à jour le paiement en SUCCESS via webhook
     */
    public void markPaymentSucceeded(String paymentIntentId) {
        Payment payment = paymentRepository.findByStripePaymentIntentId(paymentIntentId);
        if (payment != null) {
            payment.setStatus(PaymentStatusEnum.SUCCEEDED);
            paymentRepository.save(payment);
        } else {
            log.warn("Webhook Stripe : paymentIntent non trouvé en base (id={}). Ignoré.", paymentIntentId);
        }
    }

    public void markPaymentFailed(String paymentIntentId) {
        Payment payment = paymentRepository.findByStripePaymentIntentId(paymentIntentId);
        if (payment != null) {
            payment.setStatus(PaymentStatusEnum.FAILED);
            paymentRepository.save(payment);
        }

    }



}
