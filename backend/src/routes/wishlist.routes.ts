import { Router } from 'express';
import { wishlistController } from '../controllers/wishlist.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', wishlistController.getMyWishlist);
router.post('/toggle', wishlistController.toggleWishlist);

export default router;
