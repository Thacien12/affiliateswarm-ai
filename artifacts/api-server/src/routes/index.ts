import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productScoutRouter from "./product-scout";
import credentialsRouter from "./credentials";
import agentTrainingRouter from "./agent-training";
import socialRouter from "./social";
import approvalsRouter from "./approvals";
import publicRouter from "./public";

const router: IRouter = Router();

router.use(healthRouter);
router.use(publicRouter);
router.use(productScoutRouter);
router.use(credentialsRouter);
router.use(agentTrainingRouter);
router.use(socialRouter);
router.use(approvalsRouter);

export default router;
