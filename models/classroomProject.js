// jshint esversion: 8
// jshint node: true
"use strict";

const mongoose = require("mongoose");

const ClassroomProjectSchema = new mongoose.Schema(
  {
    classroom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Classroom",
      required: true,
      index: true,
    },
    // _id of the student subdocument in Classroom.students
    student: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    xml: {
      type: String,
    },
  },
  {
    // updatedAt is shown as "last change" in the classroom dashboard
    timestamps: true,
  }
);

module.exports = mongoose.model("ClassroomProject", ClassroomProjectSchema);
