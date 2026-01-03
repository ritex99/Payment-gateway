package com.example.paymentgateway.service;

import com.example.paymentgateway.model.Transaction;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class PaymentService {

    private final Map<String, Transaction> store = new ConcurrentHashMap<>();
    private final Random random = new Random();

    /* CREATE TRANSACTION */
    public Transaction create(long amount, String method, String detail) {
        String txId = UUID.randomUUID().toString();
        Transaction tx = new Transaction(txId, amount, method, detail);
        store.put(txId, tx);
        return tx;
    }

    /* PROCESS NON-OTP PAYMENTS */
    public Transaction processPayment(String txId) {
        Transaction tx = store.get(txId);
        if (tx == null) return null;

        boolean success;

        switch (tx.getMethod().toUpperCase()) {
            case "CARD":
            case "UPI":
                success = true;
                break;

            case "WALLET":
                success = random.nextInt(10) > 1; // 80%
                break;

            case "EMI":
                success = random.nextInt(10) > 2; // 70%
                break;

            case "PAYLATER":
                success = random.nextInt(10) > 3; // 60%
                break;

            default:
                success = false;
        }

        tx.setStatus(success
                ? Transaction.Status.SUCCESS
                : Transaction.Status.FAILED);

        return tx;
    }

    /* PROCESS NETBANKING OTP (OTP = 111111) */
    public Transaction processOtp(String txId, String otp) {
        Transaction tx = store.get(txId);
        if (tx == null) return null;

        boolean valid = "111111".equals(otp);

        tx.setStatus(valid
                ? Transaction.Status.SUCCESS
                : Transaction.Status.FAILED);

        return tx;
    }
}
