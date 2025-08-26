import React, { useEffect, useState } from 'react'
import { useParams } from "react-router-dom";
import Common from '../Utils/Common';
import Cookies from "js-cookie";
import { toast } from 'react-toastify';



const ThankyouPage = () => {

    const [purchasedData, setPurchasedData] = useState('');
    const [details, setDetails] = useState('');


    const { id } = useParams();

    const fetchDashboardData = async () => {
        try {
            const token = Cookies.get("token");
            const result = await Common.callAPI("GET", {
                url: `api/userpurchasedbook?storyId=${id}`,
                token,
            });

            setPurchasedData(result?.data?.firstPage)
            setDetails(result?.data?.purchasedStory)

        } catch (error) {
            console.log(error)
            toast.error("Something went wrong");
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);



    return (
        <>
            <div>
                <h1 style={{ textAlign: 'center', color: '#43b352ff', marginBottom: 30 }}>
                    Thank You for Purchasing the Book!
                </h1>
                <div>
                    <p><strong>Book Name :</strong> {purchasedData?.storyId?.name}</p>
                    <p><strong>Description : </strong>{purchasedData?.storyId?.description}</p>
                    <p><strong>Genre:</strong> {purchasedData?.storyId?.genre}</p>
                    <p><strong>Gender:</strong> {purchasedData?.storyId?.gender}</p>
                    <p><strong>Age:</strong> {purchasedData?.storyId?.age}</p>
                    <p><strong>Price:</strong> ₹{purchasedData?.storyId?.price}</p>

                    <div
                        style={{ justifyContent: 'center', display: 'flex', marginTop: '   ' }}
                        dangerouslySetInnerHTML={{
                            __html: purchasedData?.htmldata
                                ? purchasedData.htmldata
                                    .replace(/{{name}}/g, details.name || '')
                                    .replace(/{{image}}/g, purchasedData.url || '')
                                : '',
                        }}
                    />
                    <div>
                        <button style={{marginTop:'15px'}}>Download</button>
                    </div>

                </div>
            </div>
        </>
    )
}

export default ThankyouPage