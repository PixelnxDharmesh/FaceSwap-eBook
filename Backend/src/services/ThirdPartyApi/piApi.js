import { resolve } from "path";
import { callApi } from "../../helper/api.js"

const delay = (time = 2000) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            resolve()
        }, 2000);
    })
}

export const faceSwapCreateTask = (
    target_image,
    swap_image,
    retries = 5, index
) => {
    return new Promise(async (resolve, reject) => {
        console.log({ index })
        try {
            const headers = {
                'x-api-key': process.env.PiApiKey,
            }
            const result = await callApi({
                url: "https://api.piapi.ai/api/v1/task",
                method: 'POST',
                headers,
                params: {},
                data: {
                    model: "Qubico/image-toolkit",
                    task_type: "face-swap",
                    input: {
                        target_image,
                        swap_image
                    }
                },
                isFormData: false,
                timeout: 10000,
            });

            console.log("API response:", result);

            if (result.code === 200) {
                resolve(result.data);
            } else {
                // throw new Error(result.message);
            }
        } catch (e) {
            if (retries > 1) {
                // retry 
                await delay()
                console.log({ e })
                resolve(faceSwapCreateTask(target_image, swap_image, retries - 1, index));
            } else {
                reject(`API failed after 5 attempts: ${e}`);
            }
        }
    });
}

export const getTaskStatus = (taskId) => {
    return new Promise(async (resolve, reject) => {
        try {
            const headers = {
                'x-api-key': process.env.PiApiKey,
            }

            let result = await callApi({
                url: "https://api.piapi.ai/api/v1/task/" + taskId,
                method: 'GET',
                headers,
                params: {},
                data: {},
                isFormData: false,
                timeout: 10000,
            })
            console.log({ result })
            resolve(result)
        } catch (e) {
            reject(e)
        }
    })
}
