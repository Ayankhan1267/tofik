import axios from 'axios'
import config from '../config/config.js'

const sendOtp = async (otp, phoneNumber) => {
    try {
        var urlconfig = {
            method: 'get',
            maxBodyLength: Infinity,
            url: `https://2factor.in/API/V1/${config.twofactor.TWOF_ACTOR_API_KEY}/SMS/${phoneNumber}/${otp}/${config.twofactor.TWOF_ACTOR_OTP_TEMPLATE || 'OTP1'}`,
            headers: {}
        };
        const { data } = await axios(urlconfig)

        return data

    } catch (error) {
        throw new Error(err?.message || "Error While Sending OTP")
    }
}


export default sendOtp