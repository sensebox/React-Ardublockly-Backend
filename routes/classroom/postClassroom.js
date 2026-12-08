// jshint esversion: 8
// jshint node: true
"use strict";

const Classroom = require("../../models/classroom");
const { generateClassroomCode } = require("../../helper/classroomCode");
const {
  prepareStudents,
  classroomResponse,
} = require("../../helper/classroomHelpers");

/**
 * @api {post} /classroom Create classroom
 * @apiName postClassroom
 * @apiDescription Create a classroom with nicknames. A join code is generated.
 * @apiGroup Classroom
 *
 * @apiHeader {String} Authorization allows to send a valid JSON Web Token along with this request with `Bearer` prefix.
 *
 * @apiParam {String} name name of the classroom
 * @apiParam {String[]} [nicknames] nicknames of the students
 *
 * @apiSuccess (Success 201) {String} message `Classroom is successfully created.`
 * @apiSuccess (Success 201) {Object} classroom `{"_id": "...", "name": "7b", "code": "K7MPQ2", "closed": false, "creator": "em@il.de", "students": [{"_id": "...", "nickname": "Fuchs"}], "createdAt": "...", "updatedAt": "..."}`
 *
 * @apiError (On error) {Object} 400 `{"message": "Name is required."}`
 * @apiError (On error) {Object} 409 `{"message": "Nicknames must be unique within a classroom.", "duplicates": ["Fuchs"]}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const postClassroom = async function (req, res) {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (!name) {
      return res.status(400).send({ message: "Name is required." });
    }
    const { students, error } = prepareStudents(req.body.nicknames || []);
    if (error) {
      const { status, ...body } = error;
      return res.status(status).send(body);
    }
    const classroom = new Classroom({
      name,
      code: await generateClassroomCode(),
      creator: req.user.email,
      students,
    });
    const saved = await classroom.save();
    return res.status(201).send({
      message: "Classroom is successfully created.",
      classroom: classroomResponse(saved),
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send(err);
  }
};

module.exports = {
  postClassroom,
};
