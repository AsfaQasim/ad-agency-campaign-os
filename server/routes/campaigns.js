const router = require('express').Router();
const ctrl = require('../controllers/campaignController');
const { authenticate, authorize } = require('../middleware/auth');

// All campaign routes require JWT authentication
router.use(authenticate);

router.get('/',    ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/',   ctrl.create);
router.put('/:id', ctrl.update);

// Soft delete (admin/manager only)
router.delete('/:id', authorize('admin', 'manager'), ctrl.remove);

// Restore a soft-deleted campaign (admin only)
router.patch('/:id/restore', authorize('admin'), ctrl.restore);

module.exports = router;
