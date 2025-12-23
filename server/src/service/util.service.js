import https from 'https';
import logger from '../util/logger.js';

const fetchPincodeData = (pincode) => {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'api.postalpincode.in',
            path: `/pincode/${pincode}`,
            method: 'GET'
        };

        const req = https.request(options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const parsedData = JSON.parse(data);
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        if (parsedData && parsedData[0] && parsedData[0].Status === 'Success') {
                            resolve({
                                success: true,
                                message: 'Pincode details fetched successfully.',
                                data: parsedData
                            });
                        } else {
                            const error = new Error(parsedData[0]?.Message || 'Invalid Pincode');
                            error.statusCode = 404;
                            reject(error);
                        }
                    } else {
                         const error = new Error(parsedData.Message || `Request failed with status code ${res.statusCode}`);
                         error.statusCode = res.statusCode;
                         reject(error);
                    }
                } catch (e) {
                     logger.error('Failed to parse response from pincode API', e);
                     const error = new Error('Could not process response from pincode service.');
                     error.statusCode = 500;
                     reject(error);
                }
            });
        });

        req.on('error', (e) => {
            logger.error('Failed to fetch pincode data from external API', e);
            const error = new Error('Could not connect to the pincode service.');
            error.statusCode = 502; // Bad Gateway
            reject(error);
        });

        req.end();
    });
};

export default {
    fetchPincodeData,
};
