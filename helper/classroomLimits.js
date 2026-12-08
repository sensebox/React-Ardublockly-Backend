// jshint esversion: 8
// jshint node: true
"use strict";

// Limits for classroom mode. Students only need a join code, so every write
// they can do must be bounded. Kept in their own module so that both the
// models and the helpers can use them without a circular require.

const MAX_XML_LENGTH = 1000000;
const MAX_TITLE_LENGTH = 100;
const DEFAULT_MAX_PROJECTS_PER_STUDENT = 10;
// upper bound for the per-classroom setting a teacher can choose
const MAX_PROJECTS_PER_STUDENT_LIMIT = 100;

module.exports = {
  MAX_XML_LENGTH,
  MAX_TITLE_LENGTH,
  DEFAULT_MAX_PROJECTS_PER_STUDENT,
  MAX_PROJECTS_PER_STUDENT_LIMIT,
};
