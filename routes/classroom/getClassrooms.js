// jshint esversion: 8
// jshint node: true
"use strict";

const Classroom = require("../../models/classroom");
const ClassroomProject = require("../../models/classroomProject");

/**
 * @api {get} /classroom Get classrooms
 * @apiName getClassrooms
 * @apiDescription Get all classrooms created by the logged in user.
 * @apiGroup Classroom
 *
 * @apiHeader {String} Authorization allows to send a valid JSON Web Token along with this request with `Bearer` prefix.
 *
 * @apiSuccess (Success 200) {String} message `Classrooms found successfully.`
 * @apiSuccess (Success 200) {Object[]} classrooms `[{"_id": "...", "name": "7b", "code": "K7MPQ2", "closed": false, "studentCount": 24, "projectCount": 31, "lastActivity": "2026-12-08T10:12:00.000Z", "createdAt": "...", "updatedAt": "..."}]`
 *
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const getClassrooms = async function (req, res) {
  try {
    const classrooms = await Classroom.find({ creator: req.user.email })
      .sort({ createdAt: -1 })
      .lean();
    const stats = await ClassroomProject.aggregate([
      { $match: { classroom: { $in: classrooms.map((c) => c._id) } } },
      {
        $group: {
          _id: "$classroom",
          projectCount: { $sum: 1 },
          lastActivity: { $max: "$updatedAt" },
        },
      },
    ]);
    const statsById = new Map(stats.map((s) => [String(s._id), s]));
    return res.status(200).send({
      message: "Classrooms found successfully.",
      classrooms: classrooms.map((c) => {
        const s = statsById.get(String(c._id));
        return {
          _id: c._id,
          name: c.name,
          code: c.code,
          closed: c.closed,
          studentCount: c.students.length,
          projectCount: s ? s.projectCount : 0,
          lastActivity: s ? s.lastActivity : null,
          createdAt: c.createdAt,
          updatedAt: c.updatedAt,
        };
      }),
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

module.exports = {
  getClassrooms,
};
