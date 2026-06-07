import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productScoutRouter from "./product-scout";
import credentialsRouter from "./credentials";
import agentTrainingRouter from "./agent-training";
import socialRouter from "./social";
import approvalsRouter from "./approvals";
import orchestratorRouter from "./orchestrator";
import publicRouter from "./public";
import authRouter from "./auth";
import { requireAdmin } from "../middleware/requireAdmin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(publicRouter);
router.use("/auth", authRouter);
router.use(requireAdmin);
router.use(productScoutRouter);
router.use(credentialsRouter);
router.use(agentTrainingRouter);
router.use(socialRouter);
router.use(approvalsRouter);
router.use(orchestratorRouter);

export default router;
