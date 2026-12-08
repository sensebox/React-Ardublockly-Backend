// jshint esversion: 8
// jshint node: true
"use strict";

const {
  findOwnedClassroom,
  prepareStudents,
  classroomResponse,
} = require("../../helper/classroomHelpers");

/**
 * @api {post} /classroom/:classroomId/students Add nicknames
 * @apiName postStudents
 * @apiDescription Add nicknames to a classroom.
 * @apiGroup Classroom
 *
 * @apiHeader {String} Authorization allows to send a valid JSON Web Token along with this request with `Bearer` prefix.
 *
 * @apiParam {ObjectId} classroomId the ID of the classroom
 * @apiParam {String[]} nicknames nicknames to add
 *
 * @apiSuccess (Success 201) {String} message `Students are successfully added.`
 * @apiSuccess (Success 201) {Object} classroom the updated classroom
 *
 * @apiError (On error) {Object} 400 `{"message": "nicknames must be an array."}`
 * @apiError (On error) {Object} 403 `{"message": "No permission for this classroom."}`
 * @apiError (On error) {Object} 404 `{"message": "Classroom not found."}`
 * @apiError (On error) {Object} 409 `{"message": "Nicknames must be unique within a classroom.", "duplicates": ["Fuchs"]}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const postStudents = async function (req, res) {
  try {
    const classroom = await findOwnedClassroom(req, res);
    if (!classroom) return;

    const { students, error } = prepareStudents(
      req.body.nicknames,
      classroom.students
    );
    if (error) {
      const { status, ...body } = error;
      return res.status(status).send(body);
    }
    if (students.length === 0) {
      return res.status(400).send({ message: "No nicknames given." });
    }
    classroom.students.push(...students);
    const saved = await classroom.save();
    return res.status(201).send({
      message: "Students are successfully added.",
      classroom: classroomResponse(saved),
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

module.exports = {
  postStudents,
};
