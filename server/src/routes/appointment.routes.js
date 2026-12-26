import { Router } from 'express'
import { cancelAppointment, createAppointment, getMyAppointments, getTodayQueue, updateAppointmentStatus } from '../controllers/appointment.controller.js'
import { requirePatientAuth } from '../middleware/patient-auth.middleware.js'
import { requireStaffAuth } from '../middleware/staff-auth.middleware.js'

const router = Router()

router.post('/', requirePatientAuth, createAppointment)
router.get('/my', requirePatientAuth, getMyAppointments)
router.patch('/:id/cancel', requirePatientAuth, cancelAppointment)
router.get('/queue', requireStaffAuth, getTodayQueue)
router.patch('/:id/status', requireStaffAuth, updateAppointmentStatus)

export default router
