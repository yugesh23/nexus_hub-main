const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const auth = require('../middleware/authMiddleware');

router.post('/:projectId', auth, applicationController.applyForProject);
router.get('/my-applications', auth, applicationController.getUserApplications);
router.get('/', auth, applicationController.getAllApplications);
router.put('/:id', auth, applicationController.updateApplicationStatus);

module.exports = router;