import express from 'express';
import {
  getGrowthDashboard,
  getSkillAssessment,
  updateSkillAssessment,
  getLearningPaths,
  enrollInLearningPath,
  getCareerGoals,
  setCareerGoal,
  updateCareerGoal,
  getCertifications,
  addCertification,
  getMentorshipOpportunities,
  getPerformanceInsights
} from '../controllers/growthController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Growth dashboard and overview
router.get('/dashboard', getGrowthDashboard);
router.get('/insights', getPerformanceInsights);

// Skills and assessments
router.get('/skills', getSkillAssessment);
router.put('/skills', updateSkillAssessment);

// Learning paths
router.get('/learning-paths', getLearningPaths);
router.post('/learning-paths/:id/enroll', enrollInLearningPath);

// Career goals
router.get('/goals', getCareerGoals);
router.post('/goals', setCareerGoal);
router.put('/goals/:id', updateCareerGoal);

// Certifications
router.get('/certifications', getCertifications);
router.post('/certifications', addCertification);

// Mentorship
router.get('/mentorship', getMentorshipOpportunities);

export default router;