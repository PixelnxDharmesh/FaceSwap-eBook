import { S3Client, CopyObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";


const AWSHelper = {};



AWSHelper.uploadS3 = (file, remotePath, options = {}) => {
    return new Promise(async (resolve, reject) => {
        try {
            const config = {
                region: process.env.region,
                credentials: {
                    accessKeyId: process.env.accessKeyId,
                    secretAccessKey: process.env.secretAccessKey,
                },
            };
            const client = new S3Client(config);
            let defaultOptions = {
                ACL: "public-read",
                Bucket: process.env.bucketname
            };
            let uploadParams = {
                ...defaultOptions,
                ...options,
            };
            console.log(uploadParams)
            uploadParams.Key = remotePath;
            uploadParams.Body = file?.data ? file.data : file


            const parallelUploads3 = new Upload({
                client: client,
                params: uploadParams,
            });

            parallelUploads3.on("httpUploadProgress", (progress) => {
                // console.log(progress)
            });

            const data = await parallelUploads3.done();
            if (data?.ETag) {
                // ETag Key Location
                let { ETag, Key, Location } = data;
                resolve({ ETag, Key, Location });
            } else {
                reject(data);
            }

        } catch (e) {
            reject(e);
        }

    });
};

// AWSHelper.copyObject = async (source, target) => {
//     return new Promise(async (resolve, reject) => {
//         let params = Object.assign({}, defaultOptions);
//         params.CopySource = defaultOptions.Bucket + "/" + source;
//         params.Key = target;

//         const copyObject = async () => {
//             try {
//                 const command = new CopyObjectCommand(params);
//                 const response = await client.send(command);
//                 resolve({ key: target, data: response });
//             } catch (error) {
//                 reject("error while coping objects from s3" + err);
//                 console.error("error while coping objects from s3" + err);
//                 return;
//             }
//         };

//         copyObject();
//     });
// };

// AWSHelper.deleteObjects = (remotePaths = []) => {
//     return new Promise((resolve, reject) => {
//         let bucketName = defaultOptions.Bucket;
//         remotePaths.forEach(function (item) {
//             const params = {
//                 Bucket: bucketName,
//                 Key: item,
//             };
//             const command = new DeleteObjectCommand(params);
//             client
//                 .send(command)
//                 .then((data) => {
//                     resolve(1);
//                 })
//                 .catch((err) => {
//                     reject("error while deleting objects from s3" + err);
//                     console.error("error while deleting objects from s3" + err);
//                     return;
//                 });
//         });
//     });
// };



export default AWSHelper