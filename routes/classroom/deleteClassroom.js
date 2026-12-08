// jshint esversion: 8
// jshint node: true
"use strict";

const Classroom = require("../../models/classroom");
const ClassroomProject = require("../../models/classroomProject");
const { findOwnedClassroom } = require("../../helper/classroomHelpers");

/**
 * @api {delete} /classroom/:classroomId Delete classroom
 * @apiName deleteClassroom
 * @apiDescription Delete a classroom including all nicknames and student projects.
 * @apiGroup Classroom
 *
 * @apiHeader {String} Authorization allows to send a valid JSON Web Token along with this request with `Bearer` prefix.
 *
 * @apiParam {ObjectId} classroomId the ID of the classroom
 *
 * @apiSuccess (Success 200) {String} message `Classroom is successfully deleted.`
 *
 * @apiError (On error) {Object} 403 `{"message": "No permission for this classroom."}`
 * @apiError (On error) {Object} 404 `{"message": "Classroom not found."}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const deleteClassroom = async function (req, res) {
  try {
    const classroom = await findOwnedClassroom(req, res);
    if (!classroom) return;

    await ClassroomProject.deleteMany({ classroom: classroom._id });
    await Classroom.deleteOne({ _id: classroom._id });
    return res.status(200).send({
      message: "Classroom is successfully deleted.",
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

module.exports = {
  deleteClassroom,
};
