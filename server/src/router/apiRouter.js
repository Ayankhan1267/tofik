// routes.js
import { Router } from 'express'
import healthController from '../controller/Health/health.controller.js'
import validateRequest from '../middleware/validateRequest.js';
import authController from '../controller/Auth/auth.controller.js';
import { 
    loginSchema 
} from '../schema/auth.schema.js';

const router = Router()

router.route('/self').get(healthController.self)
router.route('/health').get(healthController.health)

// Auth routes
router.route('/auth/self').get(authController.self)
router.post('/login', validateRequest(loginSchema), authController.login);

export default router