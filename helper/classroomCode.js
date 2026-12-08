// jshint esversion: 8
// jshint node: true
"use strict";

const crypto = require("crypto");

const Classroom = require("../models/classroom");

// no 0/O, 1/I/L to avoid confusion when the code is written on a blackboard
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 6;
const MAX_TRIES = 10;

const randomCode = () => {
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += ALPHABET[crypto.randomInt(ALPHABET.length)];
  }
  return code;
};

// Returns a join code that is not used by any classroom yet.
const generateClassroomCode = async () => {
  for (let i = 0; i < MAX_TRIES; i++) {
    const code = randomCode();
    if (!(await Classroom.exists({ code }))) {
      return code;
    }
  }
  throw new Error("Could not generate a unique classroom code.");
};

const normalizeCode = (code) =>
  typeof code === "string" ? code.trim().toUpperCase() : "";

module.exports = {
  generateClassroomCode,
  normalizeCode,
};
