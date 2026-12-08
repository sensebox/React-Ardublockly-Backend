// jshint esversion: 8
// jshint node: true
"use strict";

const mongoose = require("mongoose");

const {
  DEFAULT_MAX_PROJECTS_PER_STUDENT,
  MAX_PROJECTS_PER_STUDENT_LIMIT,
} = require("../helper/classroomLimits");

const StudentSchema = new mongoose.Schema({
  nickname: {
    type: String,
    required: true,
    trim: true,
  },
  // lower-cased nickname, used for case-insensitive login and uniqueness checks
  nicknameLower: {
    type: String,
    required: true,
  },
});

const ClassroomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    // join code shown to the students, see helper/classroomCode.js
    code: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    // email of the user who created the classroom (same as Project.creator)
    creator: {
      type: String,
      ref: "User",
      required: true,
      index: true,
    },
    // closed classrooms can not be joined by new students; students who
    // already joined keep full access
    closed: {
      type: Boolean,
      default: false,
    },
    // how many projects each student may create, chosen by the teacher
    maxProjectsPerStudent: {
      type: Number,
      default: DEFAULT_MAX_PROJECTS_PER_STUDENT,
      min: 1,
      max: MAX_PROJECTS_PER_STUDENT_LIMIT,
    },
    students: {
      type: [StudentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Classroom", ClassroomSchema);
