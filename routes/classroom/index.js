// jshint esversion: 8
// jshint node: true
"use strict";

var express = require("express");
var ClassroomRouter = express.Router();

const { userAuthorization } = require("../../helper/userAuthorization");
const { studentAuthorization } = require("../../helper/studentAuthorization");

const studentProjects = require("./me/studentProjects");

// Student routes (anonymous join + student token). Registered before
// "/:classroomId" so that "join" and "me" are not treated as an id.
ClassroomRouter.route("/join").post(
  require("./joinClassroom").joinClassroom
);

ClassroomRouter.route("/me").get(
  studentAuthorization,
  require("./me/getMe").getMe
);

ClassroomRouter.route("/me/projects").post(
  studentAuthorization,
  studentProjects.postMyProject
);

ClassroomRouter.route("/me/projects/:projectId")
  .get(studentAuthorization, studentProjects.getMyProject)
  .put(studentAuthorization, studentProjects.putMyProject)
  .delete(studentAuthorization, studentProjects.deleteMyProject);

// Routes for the logged in user who created the classroom.
ClassroomRouter.route("/")
  .post(userAuthorization, require("./postClassroom").postClassroom)
  .get(userAuthorization, require("./getClassrooms").getClassrooms);

ClassroomRouter.route("/:classroomId")
  .get(userAuthorization, require("./getClassroom").getClassroom)
  .put(userAuthorization, require("./putClassroom").putClassroom)
  .delete(userAuthorization, require("./deleteClassroom").deleteClassroom);

ClassroomRouter.route("/:classroomId/code").post(
  userAuthorization,
  require("./postClassroomCode").postClassroomCode
);

ClassroomRouter.route("/:classroomId/students").post(
  userAuthorization,
  require("./postStudents").postStudents
);

ClassroomRouter.route("/:classroomId/students/:studentId").delete(
  userAuthorization,
  require("./deleteStudent").deleteStudent
);

ClassroomRouter.route("/:classroomId/projects/:projectId").get(
  userAuthorization,
  require("./getClassroomProject").getClassroomProject
);

module.exports = ClassroomRouter;
