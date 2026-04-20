import mongoose from "mongoose"
import { Issue } from "../models/Issue.js"
import { issueQuerySchema, createIssueSchema, updateIssueSchema } from "../schemas/issueSchemas.js"
import { getPagination } from "../utils/pagination.js"

function buildIssueFilters(query) {
  const filters = {}

  if (query.status) {
    filters.status = query.status
  }

  if (query.priority) {
    filters.priority = query.priority
  }

  if (query.severity) {
    filters.severity = query.severity
  }

  if (query.search) {
    filters.$or = [
      { title: { $regex: query.search, $options: "i" } },
      { description: { $regex: query.search, $options: "i" } },
    ]
  }

  return filters
}

function normalizeStatusDates(update) {
  if (update.status === "Resolved") {
    update.resolvedAt = new Date()
    update.closedAt = null
  }

  if (update.status === "Closed") {
    update.closedAt = new Date()
    if (!update.resolvedAt) {
      update.resolvedAt = new Date()
    }
  }

  if (update.status === "Open" || update.status === "In Progress") {
    update.resolvedAt = null
    update.closedAt = null
  }
}

export async function createIssue(req, res) {
  const payload = createIssueSchema.parse(req.body)
  const userId = new mongoose.Types.ObjectId(req.session.userId)
  const issue = await Issue.create({
    ...payload,
    createdBy: userId,
    updatedBy: userId,
  })

  res.status(201).json({
    message: "Issue created successfully.",
    issue,
  })
}

export async function listIssues(req, res) {
  const parsedQuery = issueQuerySchema.parse(req.query)
  const filters = buildIssueFilters(parsedQuery)
  const { page, limit, skip } = getPagination(parsedQuery)
  const sortBy = parsedQuery.sortBy || "createdAt"
  const sortOrder = parsedQuery.sortOrder === "asc" ? 1 : -1

  const [issues, total, counts] = await Promise.all([
    Issue.find(filters)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit)
      .populate("createdBy updatedBy", "name email"),
    Issue.countDocuments(filters),
    Issue.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),
  ])

  const countsByStatus = {
    Open: 0,
    "In Progress": 0,
    Resolved: 0,
    Closed: 0,
  }

  for (const entry of counts) {
    countsByStatus[entry._id] = entry.count
  }

  res.json({
    issues,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
      hasNextPage: skip + issues.length < total,
    },
    countsByStatus,
  })
}

export async function getIssueById(req, res) {
  const issue = await Issue.findById(req.params.issueId).populate("createdBy updatedBy", "name email")

  if (!issue) {
    return res.status(404).json({
      message: "Issue not found.",
    })
  }

  res.json({ issue })
}

export async function updateIssue(req, res) {
  const payload = updateIssueSchema.parse(req.body)
  normalizeStatusDates(payload)

  const issue = await Issue.findByIdAndUpdate(
    req.params.issueId,
    {
      ...payload,
      updatedBy: req.session.userId,
    },
    {
      new: true,
      runValidators: true,
    },
  ).populate("createdBy updatedBy", "name email")

  if (!issue) {
    return res.status(404).json({
      message: "Issue not found.",
    })
  }

  res.json({
    message: "Issue updated successfully.",
    issue,
  })
}

export async function deleteIssue(req, res) {
  const issue = await Issue.findByIdAndDelete(req.params.issueId)

  if (!issue) {
    return res.status(404).json({
      message: "Issue not found.",
    })
  }

  res.status(204).send()
}
