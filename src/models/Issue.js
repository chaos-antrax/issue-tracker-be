import mongoose from "mongoose"
import { ISSUE_PRIORITIES, ISSUE_SEVERITIES, ISSUE_STATUSES } from "../constants/issue.js"

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 160,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },
    status: {
      type: String,
      enum: ISSUE_STATUSES,
      default: "Open",
      index: true,
    },
    priority: {
      type: String,
      enum: ISSUE_PRIORITIES,
      default: "Medium",
      index: true,
    },
    severity: {
      type: String,
      enum: ISSUE_SEVERITIES,
      default: "Major",
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    closedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
)

issueSchema.index({ title: "text", description: "text" })

export const Issue = mongoose.model("Issue", issueSchema)
