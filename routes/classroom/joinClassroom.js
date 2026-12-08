// jshint esversion: 8
// jshint node: true
"use strict";

const Classroom = require("../../models/classroom");
const { normalizeCode } = require("../../helper/classroomCode");
const { signStudentToken } = require("../../helper/studentAuthorization");

const INVALID_LOGIN = "Invalid code or nickname.";

/**
 * @api {post} /classroom/join Join classroom
 * @apiName joinClassroom
 * @apiDescription Join a classroom as a student with the join code and a nickname (no account needed). Returns a student token that is used for the /classroom/me routes.
 * @apiGroup Classroom
 *
 * @apiParam {String} code join code of the classroom (case-insensitive)
 * @apiParam {String} nickname nickname of the student (case-insensitive)
 *
 * @apiSuccess (Success 200) {String} message `Successfully joined the classroom.`
 * @apiSuccess (Success 200) {String} token student token, send as `Authorization: Bearer <token>`
 * @apiSuccess (Success 200) {Object} classroom `{"_id": "...", "name": "7b"}`
 * @apiSuccess (Success 200) {Object} student `{"_id": "...", "nickname": "Fuchs"}`
 *
 * @apiError (On error) {Object} 401 `{"message": "Invalid code or nickname."}`
 * @apiError (On error) {Object} 403 `{"message": "Classroom is closed."}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const joinClassroom = async function (req, res) {
  try {
    if (!process.env.CLASSROOM_JWT_SECRET) {
      console.error("CLASSROOM_JWT_SECRET is not set.");
      return res
        .status(500)
        .send({ message: "Classroom mode is not configured." });
    }
    const code = normalizeCode(req.body.code);
    const nickname =
      typeof req.body.nickname === "string"
        ? req.body.nickname.trim().toLowerCase()
        : "";
    if (!code || !nickname) {
      return res.status(401).send({ message: INVALID_LOGIN });
    }

    const classroom = await Classroom.findOne({ code });
    const student =
      classroom && classroom.students.find((s) => s.nicknameLower === nickname);
    // same message for a wrong code and a wrong nickname
    if (!classroom || !student) {
      return res.status(401).send({ message: INVALID_LOGIN });
    }
    if (classroom.closed) {
      return res.status(403).send({ message: "Classroom is closed." });
    }

    return res.status(200).send({
      message: "Successfully joined the classroom.",
      token: signStudentToken(classroom, student),
      classroom: { _id: classroom._id, name: classroom.name },
      student: { _id: student._id, nickname: student.nickname },
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

module.exports = {
  joinClassroom,
};
