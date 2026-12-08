// jshint esversion: 8
// jshint node: true
"use strict";

const {
  findOwnedClassroom,
  parseMaxProjectsPerStudent,
  classroomResponse,
} = require("../../helper/classroomHelpers");

/**
 * @api {put} /classroom/:classroomId Update classroom
 * @apiName putClassroom
 * @apiDescription Rename a classroom, open/close it or change how many projects each student may create. New students can not join a closed classroom; students who already joined keep full access to their projects.
 * @apiGroup Classroom
 *
 * @apiHeader {String} Authorization allows to send a valid JSON Web Token along with this request with `Bearer` prefix.
 *
 * @apiParam {ObjectId} classroomId the ID of the classroom
 * @apiParam {String} [name] new name of the classroom
 * @apiParam {Boolean} [closed] whether the classroom is closed
 * @apiParam {Number} [maxProjectsPerStudent] how many projects each student may create (1-100). Lowering it below a student's current count deletes nothing, the student just can not create new projects.
 *
 * @apiSuccess (Success 200) {String} message `Classroom is updated successfully.`
 * @apiSuccess (Success 200) {Object} classroom the updated classroom
 *
 * @apiError (On error) {Object} 400 `{"message": "Name must not be empty."}`
 * @apiError (On error) {Object} 400 `{"message": "Closed must be a boolean."}`
 * @apiError (On error) {Object} 403 `{"message": "No permission for this classroom."}`
 * @apiError (On error) {Object} 404 `{"message": "Classroom not found."}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const putClassroom = async function (req, res) {
  try {
    const classroom = await findOwnedClassroom(req, res);
    if (!classroom) return;

    if (req.body.name !== undefined) {
      const name =
        typeof req.body.name === "string" ? req.body.name.trim() : "";
      if (!name) {
        return res.status(400).send({ message: "Name must not be empty." });
      }
      classroom.name = name;
    }
    if (req.body.closed !== undefined) {
      if (typeof req.body.closed !== "boolean") {
        return res
          .status(400)
          .send({ message: "Closed must be a boolean." });
      }
      classroom.closed = req.body.closed;
    }
    const maxProjects = parseMaxProjectsPerStudent(
      req.body.maxProjectsPerStudent
    );
    if (maxProjects.error) {
      const { status, ...body } = maxProjects.error;
      return res.status(status).send(body);
    }
    if (maxProjects.value !== undefined) {
      classroom.maxProjectsPerStudent = maxProjects.value;
    }
    const saved = await classroom.save();
    return res.status(200).send({
      message: "Classroom is updated successfully.",
      classroom: classroomResponse(saved),
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

module.exports = {
  putClassroom,
};
