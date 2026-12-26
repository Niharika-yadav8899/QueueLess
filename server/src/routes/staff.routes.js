import { Router } from 'express'
import { loginStaff } from '../controllers/staff-auth.controller.js'

const router = Router()

router.post('/login', loginStaff)

export default router
