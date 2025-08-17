package com.tontine.services;

import com.stripe.model.PaymentIntent;
import com.tontine.dtos.PaymentRequestDTO;
import com.tontine.models.ApplicationUser;
import com.tontine.models.Payment;
import com.tontine.models.TontineGroup;
import com.tontine.repository.PaymentRepository;
import com.tontine.repository.StripePort;
import com.tontine.repository.TontineGroupRepository;
import com.tontine.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import static org.mockito.ArgumentMatchers.any;


import java.util.HashSet;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class PaymentServiceTest {

    @Mock
    private PaymentRepository paymentRepository;
    @Mock
    private TontineGroupRepository groupRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private StripePort stripePort;

    // Cette annotation crée paymentService ET injecte les mocks dans son constructeur
    @InjectMocks
    private PaymentService paymentService;

    @Test
    void testCreatePaymentIntent() throws Exception {
        // given
        PaymentRequestDTO request = new PaymentRequestDTO();
        request.setAmount(100.0);
        request.setGroupId(1L);
        request.setCurrency("usd");

        ApplicationUser user = new ApplicationUser();
        user.setUsername("john");

        TontineGroup group = new TontineGroup();
        group.setMembers(new HashSet<>());
        group.getMembers().add(user);

        // Mock repos
        when(userRepository.findByUsername("john"))
                .thenReturn(Optional.of(user));
        when(groupRepository.findById(1L))
                .thenReturn(Optional.of(group));

        // Mock stripePort
        PaymentIntent mockPi = new PaymentIntent();
        mockPi.setId("pi_12345");
        mockPi.setClientSecret("secret_abc");

        when(stripePort.createPaymentIntent(any()))
                .thenReturn(mockPi);

        // when
        String clientSecret = paymentService.createPaymentIntent(request, "john");

        // then
        assertEquals("secret_abc", clientSecret);
        verify(paymentRepository).save(any(Payment.class));
    }
}




