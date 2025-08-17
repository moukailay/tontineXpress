package com.tontine.repository;

import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;

public interface StripePort {
    PaymentIntent createPaymentIntent(PaymentIntentCreateParams createParams) throws StripeException;
}

