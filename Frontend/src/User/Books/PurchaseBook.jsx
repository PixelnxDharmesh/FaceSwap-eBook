import React, { useEffect, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import CheckoutForm from './CheckoutForm '
import { useNavigate } from 'react-router-dom';
import Common from "../../Utils/Common";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";

export default function StripeWrapper() {
  const [stripePromise, setStripePromise] = useState(null);
  const [paypalClientId, setPaypalClientId] = useState("");
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedGateway, setSelectedGateway] = useState("");
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {

      try {
        const keyRes = await Common.callAPI("GET", {
          url: "api/Get-Payment-key",
        });
       setLoading(false);
        if (keyRes?.data?.stripe?.publishableKey) {
          const stripe = await loadStripe(keyRes.data.stripe.publishableKey);
          setStripePromise(stripe);
        }

        if (keyRes?.data?.paypal?.clientId) {
          setPaypalClientId(keyRes.data.paypal.clientId);
        }

        const storyRes = await Common.callAPI("GET", {
          url: `api/getTemplatesbyId/${id}`,
        });

        if (!storyRes?.data?.price) throw new Error("Invalid story");

        setStory(storyRes.data);
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [id]);

  const handleSelectGateway = (gateway) => {
    setSelectedGateway(gateway);
  };

const handleCreateOrder = async () => {
    const res = await Common.callAPI('POST', {
      url: 'api/create-paypal-order',
      data: { amount: story.price },
    });
    return res.data?.orderID;
};

const handleApprove = async (data,actions) => {
  const res = await Common.callAPI('POST', {
    url: 'api/capture-paypal-order',
    data: { orderID: data.orderID },
  });

  console.log(res,"ressss")

  if ( res.data?.status === 'COMPLETED') {
    console.log(`Payment completed`);

    await Common.callAPI("POST", {
      url: "api/add-transaction",
      data: {
        storyId:story._id,
        bookName: story.name,
        price: story.price,
        type:selectedGateway
      }
    });
    toast.success('Payment Succeed!!')
      navigate(`/thankyou/${story._id}`);
  } else {
    console.log('Payment Failed');
  }
};

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;

  return (
  <div className="popup-overlay">
     <div className="popup-container w-[90%] max-w-lg bg-white p-6 rounded shadow-lg relative">
      <button
        style={{background:'none',right:'10px',top:'5px',position:'absolute'}}
        onClick={() => navigate(-1)} // Closes popup and goes back
      >
        ✕
      </button>

      <h2 className="text-xl font-bold mb-4 text-center">Choose Payment Method</h2>

      <div style={{justifyContent:'center',display:'flex',gap:'40px',marginBottom:'15px'}}>
        {selectedGateway && (
          <button
          className="px-3 py-1 bg-gray-300 rounded" 
            onClick={() => handleSelectGateway("")}
          >
            Back
          </button>
        )}

        {stripePromise && selectedGateway !== "paypal" && (
          <button
            onClick={() => handleSelectGateway("stripe")}
            className="px-4 py-2 bg-indigo-600 text-white rounded"
          >
            Pay with Stripe
          </button>
        )}
        {paypalClientId && selectedGateway !== "stripe" && (
          <button
            onClick={() => handleSelectGateway("paypal")}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Pay with PayPal
          </button>
        )}
      </div>

      {selectedGateway === "stripe" && stripePromise && story && (
        <Elements stripe={stripePromise}>
          <CheckoutForm story={story} selectedGateway={selectedGateway} />
        </Elements>
      )}

      {selectedGateway === "paypal" && paypalClientId && story && (
        <PayPalScriptProvider
          options={{
            "client-id": paypalClientId,
            currency: "USD",
            components: "buttons",
            vault: true,
            "disable-funding": "paylater",
          }}
        >
          <PayPalButtons
            style={{ layout: "vertical" }}
            createOrder={handleCreateOrder}
            onApprove={handleApprove}
          />
          <p className="mt-4 text-center">
            <strong>Book Name:</strong> {story.name}
          </p>
        </PayPalScriptProvider>
      )}
        </div>
          </div>
);

}




