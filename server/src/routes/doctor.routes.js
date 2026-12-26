import { Router } from 'express'
import { getDoctors } from '../controllers/doctor.controller.js'

const router = Router()

router.get('/', getDoctors)

export default router
