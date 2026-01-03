package com.example.paymentgateway.model;

public class Transaction {

    public enum Status { PENDING, SUCCESS, FAILED }

    private String id;
    private long amount;
    private String method;
    private String detail;
    private Status status;

    public Transaction(String id, long amount, String method, String detail) {
        this.id = id;
        this.amount = amount;
        this.method = method;
        this.detail = detail;
        this.status = Status.PENDING;
    }

    // ✅ ADD THIS METHOD
    public String getId() {
        return id;
    }

    public long getAmount() { return amount; }
    public String getMethod() { return method; }
    public String getDetail() { return detail; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
}
