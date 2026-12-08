// jshint esversion: 8
// jshint node: true
"use strict";

const jwt = require("jsonwebtoken");

const Classroom = require("../models/classroom");

const STUDENT_TOKEN_EXPIRES_IN = "30d";

// Student tokens use their own secret on purpose: a token signed with
// JWT_SECRET would be accepted by userAuthorization.
const getSecret = () => process.env.CLASSROOM_JWT_SECRET;

const signStudentToken = (classroom, student) =>
  jwt.sign(
    {
      type: "student",
      classroomId: String(classroom._id),
      studentId: String(student._id),
    },
    getSecret(),
    { expiresIn: STUDENT_TOKEN_EXPIRES_IN }
  );

/**
 * Authorizes a student who joined a classroom. Checks on every request that
 * the classroom still exists and still contains the student, so removing a
 * nickname or deleting the classroom takes effect immediately. Closing a
 * classroom only blocks new joins (see joinClassroom), students who already
 * joined keep full access to their projects.
 * Sets req.classroom and req.student.
 */
const studentAuthorization = async (req, res, next) => {
  if (!getSecret()) {
    console.error("CLASSROOM_JWT_SECRET is not set.");
    return res.status(500).json({ message: "Classroom mode is not configured." });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided." });
  }

  let decoded;
  try {
    decoded = jwt.verify(authHeader.split(" ")[1], getSecret());
  } catch (err) {
    return res.status(401).json({ message: "Invalid token." });
  }
  if (decoded.type !== "student") {
    return res.status(401).json({ message: "Invalid token." });
  }

  try {
    const classroom = await Classroom.findById(decoded.classroomId);
    const student = classroom && classroom.students.id(decoded.studentId);
    if (!classroom || !student) {
      return res.status(401).json({ message: "Classroom membership not found." });
    }
    req.classroom = classroom;
    req.student = student;
    return next();
  } catch (err) {
    return res.status(500).send(err);
  }
};

module.exports = {
  studentAuthorization,
  signStudentToken,
};
