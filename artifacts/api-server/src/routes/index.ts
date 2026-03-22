import { Router, type IRouter } from "express";
import healthRouter from "./health";
import atsRouter from "./ats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(atsRouter);

export default router;
