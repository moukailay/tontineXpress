package com.tontine.repository;

import com.tontine.models.ApplicationUser;
import com.tontine.models.Payment;
import com.tontine.models.PaymentStatusEnum;
import com.tontine.models.TontineGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    @Query("SELECT p FROM Payment p WHERE p.stripePaymentIntentId = :intentId")
    Payment findByStripePaymentIntentId(@Param("intentId") String intentId);


    Payment findByUserAndGroupAndStatus(ApplicationUser user, TontineGroup group, PaymentStatusEnum status);
    List<Payment> findAllByUserAndGroupAndStatus(ApplicationUser user, TontineGroup group, PaymentStatusEnum status);


    long countByGroupAndStatusNot(TontineGroup group, PaymentStatusEnum paymentStatusEnum);

    void deleteByGroup(TontineGroup group);

    List<Payment> findAllByGroupAndStatus(TontineGroup group, PaymentStatusEnum status);

    @Query("SELECT COUNT(p) FROM Payment p WHERE p.group.groupId = :groupId AND p.status = 'SUCCEEDED'")
    long countSuccessfulPaymentsForCurrentCycle(@Param("groupId") Long groupId);

    @Query("SELECT SUM(p.amount) FROM Payment p " +
            "WHERE p.group.groupId = :groupId AND p.status = :status")
    Double sumAmountsByGroupIdAndStatus(@Param("groupId") Long groupId, @Param("status") PaymentStatusEnum status);
}
