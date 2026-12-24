import { Router } from 'express';
import { hotelController } from '../controllers/hotel.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createHotelSchema,
  updateHotelSchema,
  createRoomSchema,
  updateRoomSchema,
  searchHotelsSchema,
} from '../validators/hotel.validator';

const router = Router();

// Public hotel browsing and search
router.get('/', validate(searchHotelsSchema), hotelController.searchHotels);
router.get('/smart-search', hotelController.smartSearch);
router.get('/:id', hotelController.getHotelDetails);

// Owner / Admin hotel management
router.post(
  '/',
  authenticate,
  authorize('OWNER', 'ADMIN'),
  validate(createHotelSchema),
  hotelController.createHotel
);

router.patch(
  '/:id',
  authenticate,
  authorize('OWNER', 'ADMIN'),
  validate(updateHotelSchema),
  hotelController.updateHotel
);

router.delete(
  '/:id',
  authenticate,
  authorize('OWNER', 'ADMIN'),
  hotelController.deleteHotel
);

// Room management
router.post(
  '/:id/rooms',
  authenticate,
  authorize('OWNER', 'ADMIN'),
  validate(createRoomSchema),
  hotelController.addRoom
);

router.patch(
  '/rooms/:roomId',
  authenticate,
  authorize('OWNER', 'ADMIN'),
  validate(updateRoomSchema),
  hotelController.updateRoom
);

router.delete(
  '/rooms/:roomId',
  authenticate,
  authorize('OWNER', 'ADMIN'),
  hotelController.deleteRoom
);

export default router;
