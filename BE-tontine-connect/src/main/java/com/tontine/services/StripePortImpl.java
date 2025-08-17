package com.tontine.services;

import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import com.tontine.repository.StripePort;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class StripePortImpl implements StripePort {

    @Value("${stripe.secret.key}")
    private String stripeSecretKey;

    @Override
    public PaymentIntent createPaymentIntent(PaymentIntentCreateParams createParams) throws StripeException {
        Stripe.apiKey = stripeSecretKey;
        return PaymentIntent.create(createParams);
    }
}

