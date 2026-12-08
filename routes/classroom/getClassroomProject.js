// jshint esversion: 8
// jshint node: true
"use strict";

const ClassroomProject = require("../../models/classroomProject");
const {
  findOwnedClassroom,
  isValidId,
} = require("../../helper/classroomHelpers");

/**
 * @api {get} /classroom/:classroomId/projects/:projectId Get student project
 * @apiName getClassroomProject
 * @apiDescription Get a project of a student in the classroom, including the xml (read-only view for the classroom creator).
 * @apiGroup Classroom
 *
 * @apiHeader {String} Authorization allows to send a valid JSON Web Token along with this request with `Bearer` prefix.
 *
 * @apiParam {ObjectId} classroomId the ID of the classroom
 * @apiParam {ObjectId} projectId the ID of the project
 *
 * @apiSuccess (Success 200) {String} message `Project found successfully.`
 * @apiSuccess (Success 200) {Object} project `{"_id": "...", "title": "Ampel", "xml": "<xml>...</xml>", "student": "...", "nickname": "Fuchs", "createdAt": "...", "updatedAt": "..."}`
 *
 * @apiError (On error) {Object} 403 `{"message": "No permission for this classroom."}`
 * @apiError (On error) {Object} 404 `{"message": "Project not found."}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const getClassroomProject = async function (req, res) {
  try {
    const classroom = await findOwnedClassroom(req, res);
    if (!classroom) return;

    const project = isValidId(req.params.projectId)
      ? await ClassroomProject.findOne({
          _id: req.params.projectId,
          classroom: classroom._id,
        }).lean()
      : null;
    if (!project) {
      return res.status(404).send({ message: "Project not found." });
    }
    const student = classroom.students.id(project.student);
    return res.status(200).send({
      message: "Project found successfully.",
      project: {
        _id: project._id,
        title: project.title,
        xml: project.xml,
        student: project.student,
        nickname: student ? student.nickname : null,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      },
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

module.exports = {
  getClassroomProject,
};
