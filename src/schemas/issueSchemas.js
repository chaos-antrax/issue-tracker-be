import { z } from "zod"
import { ISSUE_PRIORITIES, ISSUE_SEVERITIES, ISSUE_STATUSES } from "../constants/issue.js"

export const createIssueSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(5000),
  priority: z.enum(ISSUE_PRIORITIES).optional(),
  severity: z.enum(ISSUE_SEVERITIES).optional(),
  status: z.enum(ISSUE_STATUSES).optional(),
})

export const updateIssueSchema = createIssueSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided.",
)

export const issueQuerySchema = z.object({
  search: z.string().trim().optional(),
  status: z.enum(ISSUE_STATUSES).optional(),
  priority: z.enum(ISSUE_PRIORITIES).optional(),
  severity: z.enum(ISSUE_SEVERITIES).optional(),
  sortBy: z.enum(["createdAt", "updatedAt", "title", "priority", "status"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
})
