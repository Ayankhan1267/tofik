import utilService from '../../service/util.service.js';

const getPincodeDetails = async (req, res, next) => {
    try {
        const { pincode } = req.params;
        const result = await utilService.fetchPincodeData(pincode);
        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export default {
    getPincodeDetails,
};
