import { Router } from 'express'
import { loginPatient, registerPatient } from '../controllers/auth.controller.js'
import { validateLogin, validateRegistration } from '../middleware/auth-validation.middleware.js'

const router = Router()

router.post('/register', validateRegistration, registerPatient)
router.post('/login', validateLogin, loginPatient)

export default router
