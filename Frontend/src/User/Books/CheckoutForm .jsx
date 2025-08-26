import { CardNumberElement, CardExpiryElement, CardCvcElement, useStripe, useElements } from "@stripe/react-stripe-js";
import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';
import Common from "../../Utils/Common";
import { toast } from "react-toastify";

export default function CheckoutForm({ story, selectedGateway }) {
    const stripe = useStripe();
    const elements = useElements();
    const [processing, setProcessing] = useState(false);
    const [clientSecret, setClientSecret] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!stripe || !elements) return;

        setProcessing(true);

        try {
            const intentRes = await Common.callAPI("POST", {
                url: "api/stripe-payment-intent",
                data: {
                    amount: story.price * 100,
                    currency: "usd",
                },
            });

            if (!intentRes?.data?.clientSecret) {
                throw new Error("Client secret not received");
            }

            setClientSecret(intentRes.data.clientSecret);

            const { error, paymentIntent } = await stripe.confirmCardPayment(intentRes.data.clientSecret, {
                payment_method: {
                    card: elements.getElement(CardNumberElement),
                },
            });
            if (error) {
                console.log(`Payment error: ${error.message}`);
            } else if (paymentIntent?.status === "succeeded") {
                console.log("Payment succeeded!");
                await Common.callAPI("POST", {
                    url: "api/add-transaction",
                    data: {
                        storyId:story._id,
                        bookName: story.name,
                        price: story.price,
                        type: selectedGateway
                    }
                });
                 toast.success('Payment Succeed!!')
                navigate(`/thankyou/${story._id}`);
            }
        } catch (err) {
            console.log("Stripe Payment Error:", err.message);
        } finally {
            setProcessing(false);
        }
    };

    const inputWrapperStyle = {
        marginBottom: "16px",
        padding: "10px",
        border: "1px solid #ccc",
        borderRadius: "6px",
    };

    const elementStyle = {
        style: {
            base: {
                color: "#ffffff",
                fontSize: "16px",
                '::placeholder': {
                    color: "#858383ff",
                },
            },
            invalid: {
                color: "#ff4d4f",
            },
        },
    };

    return (
        <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "20px" }}>
                <label style={{ fontWeight: "bold" }}>Card Number</label>
                <div style={inputWrapperStyle}>
                    <CardNumberElement options={{ ...elementStyle, disableLink: true }} />
                </div>
            </div>

            <div style={{ marginBottom: "20px" }}>
                <label style={{ fontWeight: "bold" }}>Expiry Date</label>
                <div style={inputWrapperStyle}>
                    <CardExpiryElement options={elementStyle} />
                </div>
            </div>

            <div style={{ marginBottom: "20px" }}>
                <label style={{ fontWeight: "bold" }}>CVC</label>
                <div style={inputWrapperStyle}>
                    <CardCvcElement options={elementStyle} />
                </div>
            </div>
            <p><strong>Book Name : </strong> {story.name}</p>
            <button
                type="submit"
                disabled={!stripe || processing}
            >
                {processing ? "Processing..." : `Pay ₹${story.price}`}
            </button>
        </form>
    );
}
