// jshint esversion: 8
// jshint node: true
"use strict";

const { generateClassroomCode } = require("../../helper/classroomCode");
const {
  findOwnedClassroom,
  classroomResponse,
} = require("../../helper/classroomHelpers");

/**
 * @api {post} /classroom/:classroomId/code Regenerate join code
 * @apiName postClassroomCode
 * @apiDescription Generate a new join code. The old code stops working; students who already joined stay logged in.
 * @apiGroup Classroom
 *
 * @apiHeader {String} Authorization allows to send a valid JSON Web Token along with this request with `Bearer` prefix.
 *
 * @apiParam {ObjectId} classroomId the ID of the classroom
 *
 * @apiSuccess (Success 200) {String} message `Classroom code is regenerated successfully.`
 * @apiSuccess (Success 200) {Object} classroom the updated classroom
 *
 * @apiError (On error) {Object} 403 `{"message": "No permission for this classroom."}`
 * @apiError (On error) {Object} 404 `{"message": "Classroom not found."}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const postClassroomCode = async function (req, res) {
  try {
    const classroom = await findOwnedClassroom(req, res);
    if (!classroom) return;

    classroom.code = await generateClassroomCode();
    const saved = await classroom.save();
    return res.status(200).send({
      message: "Classroom code is regenerated successfully.",
      classroom: classroomResponse(saved),
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

module.exports = {
  postClassroomCode,
};
