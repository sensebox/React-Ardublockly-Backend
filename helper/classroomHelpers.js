// jshint esversion: 8
// jshint node: true
"use strict";

const mongoose = require("mongoose");

const Classroom = require("../models/classroom");
const { MAX_PROJECTS_PER_STUDENT_LIMIT } = require("./classroomLimits");

const MAX_NICKNAME_LENGTH = 30;
const MAX_STUDENTS = 100;

/**
 * Validates maxProjectsPerStudent from a request body. Returns
 * { value } (undefined if not given) or { error } as a response body for a 400.
 */
const parseMaxProjectsPerStudent = (raw) => {
  if (raw === undefined) return {};
  if (
    !Number.isInteger(raw) ||
    raw < 1 ||
    raw > MAX_PROJECTS_PER_STUDENT_LIMIT
  ) {
    return {
      error: {
        status: 400,
        message: `maxProjectsPerStudent must be an integer between 1 and ${MAX_PROJECTS_PER_STUDENT_LIMIT}.`,
      },
    };
  }
  return { value: raw };
};

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Validates a list of nicknames against each other and the existing students.
 * Returns { students, error } where students are ready to push into
 * Classroom.students and error is a response body for a 400/409.
 */
const prepareStudents = (nicknames, existingStudents = []) => {
  if (!Array.isArray(nicknames)) {
    return { error: { status: 400, message: "nicknames must be an array." } };
  }
  const taken = new Set(existingStudents.map((s) => s.nicknameLower));
  const students = [];
  const duplicates = [];
  for (const raw of nicknames) {
    if (typeof raw !== "string") continue;
    const nickname = raw.trim();
    if (!nickname) continue;
    if (nickname.length > MAX_NICKNAME_LENGTH) {
      return {
        error: {
          status: 400,
          message: `Nicknames can have at most ${MAX_NICKNAME_LENGTH} characters.`,
        },
      };
    }
    const nicknameLower = nickname.toLowerCase();
    if (taken.has(nicknameLower)) {
      duplicates.push(nickname);
      continue;
    }
    taken.add(nicknameLower);
    students.push({ nickname, nicknameLower });
  }
  if (duplicates.length > 0) {
    return {
      error: {
        status: 409,
        message: "Nicknames must be unique within a classroom.",
        duplicates,
      },
    };
  }
  if (existingStudents.length + students.length > MAX_STUDENTS) {
    return {
      error: {
        status: 400,
        message: `A classroom can have at most ${MAX_STUDENTS} students.`,
      },
    };
  }
  return { students };
};

/**
 * Loads the classroom from req.params.classroomId and checks that the
 * logged in user created it. Sends the error response itself and returns
 * null if not.
 */
const findOwnedClassroom = async (req, res) => {
  const id = req.params.classroomId;
  const classroom = isValidId(id) ? await Classroom.findById(id) : null;
  if (!classroom) {
    res.status(404).send({ message: "Classroom not found." });
    return null;
  }
  if (classroom.creator !== req.user.email) {
    res.status(403).send({ message: "No permission for this classroom." });
    return null;
  }
  return classroom;
};

// The classroom as returned to its creator (without internal fields).
const classroomResponse = (classroom) => ({
  _id: classroom._id,
  name: classroom.name,
  code: classroom.code,
  closed: classroom.closed,
  maxProjectsPerStudent: classroom.maxProjectsPerStudent,
  creator: classroom.creator,
  students: classroom.students.map((s) => ({
    _id: s._id,
    nickname: s.nickname,
  })),
  createdAt: classroom.createdAt,
  updatedAt: classroom.updatedAt,
});

module.exports = {
  parseMaxProjectsPerStudent,
  isValidId,
  prepareStudents,
  findOwnedClassroom,
  classroomResponse,
};
