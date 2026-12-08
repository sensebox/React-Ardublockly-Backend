// jshint esversion: 8
// jshint node: true
"use strict";

const ClassroomProject = require("../../../models/classroomProject");

/**
 * @api {get} /classroom/me Get own classroom
 * @apiName getMe
 * @apiDescription Get the classroom, nickname and projects of the logged in student.
 * @apiGroup Classroom Student
 *
 * @apiHeader {String} Authorization student token from /classroom/join with `Bearer` prefix.
 *
 * @apiSuccess (Success 200) {String} message `Classroom found successfully.`
 * @apiSuccess (Success 200) {Object} classroom `{"_id": "...", "name": "7b", "maxProjectsPerStudent": 10}`
 * @apiSuccess (Success 200) {Object} student `{"_id": "...", "nickname": "Fuchs"}`
 * @apiSuccess (Success 200) {Object[]} projects `[{"_id": "...", "title": "Ampel", "xml": "<xml>...</xml>", "createdAt": "...", "updatedAt": "..."}]`
 *
 * @apiError (On error) {Object} 401 `{"message": "Classroom membership not found."}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const getMe = async function (req, res) {
  try {
    const projects = await ClassroomProject.find({
      classroom: req.classroom._id,
      student: req.student._id,
    })
      .select("_id title xml createdAt updatedAt")
      .sort({ updatedAt: -1 })
      .lean();
    return res.status(200).send({
      message: "Classroom found successfully.",
      classroom: {
        _id: req.classroom._id,
        name: req.classroom.name,
        maxProjectsPerStudent: req.classroom.maxProjectsPerStudent,
      },
      student: { _id: req.student._id, nickname: req.student.nickname },
      projects,
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

module.exports = {
  getMe,
};
