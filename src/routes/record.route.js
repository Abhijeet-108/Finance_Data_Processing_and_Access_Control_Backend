import { Router } from "express";
import { CreateRecord, ViewRecord, UpdateRecord, DeleteRecord, FilterRecords, GetDashboardSummary } from "../controllers/record.controller.js";
import { verifyToken, isAdmin, isAnalyst, isViewer , authorizeRoles} from "../middlewares/auth.middleware.js";

const recordRouter = Router();

recordRouter.route("/create-record").post(verifyToken, authorizeRoles("admin"), CreateRecord);
recordRouter.route("/view-record").get(verifyToken, ViewRecord);
recordRouter.route("/update-record/:id").put(verifyToken, authorizeRoles("admin"), UpdateRecord);
recordRouter.route("/delete-record/:id").delete(verifyToken, authorizeRoles("admin"), DeleteRecord);
recordRouter.route("/filter-records").get(verifyToken, FilterRecords);
recordRouter.route("/dashboard").get(verifyToken, authorizeRoles("admin", "analyst") , GetDashboardSummary);

export default recordRouter;