import express from 'express';
import {
  getTeamNetwork,
  getRecognitions,
  createRecognition,
  getCollaborationInsights,
  getTeamProjects,
  createTeamProject,
  updateTeamProject,
  getKnowledgeSharing,
  createKnowledgePost,
  getMentorshipPrograms
} from '../controllers/collaborationController.js';
import { authMiddleware, managerMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Team network and collaboration
router.get('/network', getTeamNetwork);
router.get('/insights', getCollaborationInsights);

// Recognition system
router.get('/recognitions', getRecognitions);
router.post('/recognitions', createRecognition);

// Team projects
router.get('/projects', getTeamProjects);
router.post('/projects', managerMiddleware, createTeamProject);
router.put('/projects/:id', updateTeamProject);

// Knowledge sharing
router.get('/knowledge', getKnowledgeSharing);
router.post('/knowledge', createKnowledgePost);

// Mentorship
router.get('/mentorship', getMentorshipPrograms);

export default router;