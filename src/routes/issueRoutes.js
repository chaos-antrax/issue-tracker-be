import { Router } from "express"
import {
  createIssue,
  deleteIssue,
  getIssueById,
  listIssues,
  updateIssue,
} from "../controllers/issueController.js"
import { requireAuth } from "../middlewares/auth.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const router = Router()

router.use(requireAuth)

router.get("/", asyncHandler(listIssues))
router.post("/", asyncHandler(createIssue))
router.get("/:issueId", asyncHandler(getIssueById))
router.patch("/:issueId", asyncHandler(updateIssue))
router.delete("/:issueId", asyncHandler(deleteIssue))

export default router
