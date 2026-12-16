package com.stayease.dto;

import com.stayease.model.PaymentMethod;
import jakarta.validation.constraints.NotNull;

public class PaymentFormRequest {

    @NotNull(message = "Please choose a payment method")
    private PaymentMethod paymentMethod = PaymentMethod.SIMULATED_CARD;

    private String cardHolderName;
    private String cardNumber;
    private String cardExpiry;
    private String cardCvv;
    private String upiId;

    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getCardHolderName() { return cardHolderName; }
    public void setCardHolderName(String cardHolderName) { this.cardHolderName = cardHolderName; }

    public String getCardNumber() { return cardNumber; }
    public void setCardNumber(String cardNumber) { this.cardNumber = cardNumber; }

    public String getCardExpiry() { return cardExpiry; }
    public void setCardExpiry(String cardExpiry) { this.cardExpiry = cardExpiry; }

    public String getCardCvv() { return cardCvv; }
    public void setCardCvv(String cardCvv) { this.cardCvv = cardCvv; }

    public String getUpiId() { return upiId; }
    public void setUpiId(String upiId) { this.upiId = upiId; }
}
