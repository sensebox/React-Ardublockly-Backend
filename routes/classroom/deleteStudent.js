// jshint esversion: 8
// jshint node: true
"use strict";

const ClassroomProject = require("../../models/classroomProject");
const {
  findOwnedClassroom,
  classroomResponse,
} = require("../../helper/classroomHelpers");

/**
 * @api {delete} /classroom/:classroomId/students/:studentId Remove nickname
 * @apiName deleteStudent
 * @apiDescription Remove a nickname from a classroom including all projects of this student. The student is logged out with the next request.
 * @apiGroup Classroom
 *
 * @apiHeader {String} Authorization allows to send a valid JSON Web Token along with this request with `Bearer` prefix.
 *
 * @apiParam {ObjectId} classroomId the ID of the classroom
 * @apiParam {ObjectId} studentId the ID of the student
 *
 * @apiSuccess (Success 200) {String} message `Student is successfully removed.`
 * @apiSuccess (Success 200) {Object} classroom the updated classroom
 *
 * @apiError (On error) {Object} 403 `{"message": "No permission for this classroom."}`
 * @apiError (On error) {Object} 404 `{"message": "Student not found."}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const deleteStudent = async function (req, res) {
  try {
    const classroom = await findOwnedClassroom(req, res);
    if (!classroom) return;

    const student = classroom.students.id(req.params.studentId);
    if (!student) {
      return res.status(404).send({ message: "Student not found." });
    }
    await ClassroomProject.deleteMany({
      classroom: classroom._id,
      student: student._id,
    });
    classroom.students.pull(student._id);
    const saved = await classroom.save();
    return res.status(200).send({
      message: "Student is successfully removed.",
      classroom: classroomResponse(saved),
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

module.exports = {
  deleteStudent,
};
