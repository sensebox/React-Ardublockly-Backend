// jshint esversion: 8
// jshint node: true
"use strict";

const ClassroomProject = require("../../models/classroomProject");
const {
  findOwnedClassroom,
  classroomResponse,
} = require("../../helper/classroomHelpers");

/**
 * @api {get} /classroom/:classroomId Get classroom
 * @apiName getClassroom
 * @apiDescription Get a classroom with all students and their projects (without xml), for monitoring.
 * @apiGroup Classroom
 *
 * @apiHeader {String} Authorization allows to send a valid JSON Web Token along with this request with `Bearer` prefix.
 *
 * @apiParam {ObjectId} classroomId the ID of the classroom
 *
 * @apiSuccess (Success 200) {String} message `Classroom found successfully.`
 * @apiSuccess (Success 200) {Object} classroom `{"_id": "...", "name": "7b", "code": "K7MPQ2", "closed": false, "students": [{"_id": "...", "nickname": "Fuchs", "lastActivity": "...", "projects": [{"_id": "...", "title": "Ampel", "createdAt": "...", "updatedAt": "..."}]}]}`
 *
 * @apiError (On error) {Object} 403 `{"message": "No permission for this classroom."}`
 * @apiError (On error) {Object} 404 `{"message": "Classroom not found."}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const getClassroom = async function (req, res) {
  try {
    const classroom = await findOwnedClassroom(req, res);
    if (!classroom) return;

    const projects = await ClassroomProject.find({ classroom: classroom._id })
      .select("-xml")
      .sort({ updatedAt: -1 })
      .lean();

    const response = classroomResponse(classroom);
    response.students = response.students.map((student) => {
      const own = projects.filter(
        (p) => String(p.student) === String(student._id)
      );
      return {
        ...student,
        // projects are sorted by updatedAt desc
        lastActivity: own.length > 0 ? own[0].updatedAt : null,
        projects: own.map((p) => ({
          _id: p._id,
          title: p.title,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
        })),
      };
    });

    return res.status(200).send({
      message: "Classroom found successfully.",
      classroom: response,
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

module.exports = {
  getClassroom,
};
