package com.example.paymentgateway.controller;

import com.example.paymentgateway.model.Transaction;
import com.example.paymentgateway.service.PaymentService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    /* =========================
       CREATE CHECKOUT
    ========================= */
    @PostMapping("/checkout")
    public Map<String, Object> checkout(@RequestBody Map<String, Object> body) {

        long amount = ((Number) body.get("amount")).longValue();
        String method = (String) body.get("method");
        String detail = (String) body.getOrDefault("detail", "");

        Transaction tx = paymentService.create(amount, method, detail);

        return Map.of(
                "txId", tx.getId(),
                "status", tx.getStatus()
        );
    }

    /* =========================
       PROCESS NON-OTP PAYMENTS
       (CARD / UPI / WALLET / EMI / PAYLATER)
    ========================= */
    @PostMapping("/process/{txId}")
    public Map<String, Object> process(@PathVariable String txId) {

        Transaction tx = paymentService.processPayment(txId);

        return Map.of(
                "txId", tx.getId(),
                "status", tx.getStatus()
        );
    }

    /* =========================
       PROCESS NETBANKING OTP
       OTP = 111111
    ========================= */
    @PostMapping("/verify-otp/{txId}")
    public Map<String, Object> verifyOtp(@PathVariable String txId,
                                         @RequestBody Map<String, String> body) {

        String otp = body.get("otp");

        Transaction tx = paymentService.processOtp(txId, otp);

        return Map.of(
                "txId", tx.getId(),
                "status", tx.getStatus()
        );
    }
}
