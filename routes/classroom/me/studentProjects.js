// jshint esversion: 8
// jshint node: true
"use strict";

const ClassroomProject = require("../../../models/classroomProject");
const { isValidId } = require("../../../helper/classroomHelpers");
const {
  MAX_XML_LENGTH,
  MAX_TITLE_LENGTH,
} = require("../../../helper/classroomLimits");

// Every query is limited to the projects of the logged in student.
const ownFilter = (req, extra = {}) => ({
  classroom: req.classroom._id,
  student: req.student._id,
  ...extra,
});

const projectResponse = (project) => ({
  _id: project._id,
  title: project.title,
  xml: project.xml,
  createdAt: project.createdAt,
  updatedAt: project.updatedAt,
});

const notFound = (res) =>
  res.status(404).send({ message: "Project not found." });

// Returns an error message for an invalid title, or null.
const titleError = (title) => {
  if (!title) return "Title must not be empty.";
  if (title.length > MAX_TITLE_LENGTH) {
    return `Title can have at most ${MAX_TITLE_LENGTH} characters.`;
  }
  return null;
};

// Returns an error message for an invalid xml, or null.
const xmlError = (xml) => {
  if (typeof xml !== "string") return "xml must be a string.";
  if (xml.length > MAX_XML_LENGTH) {
    return `xml can have at most ${MAX_XML_LENGTH} characters.`;
  }
  return null;
};

/**
 * @api {get} /classroom/me/projects/:projectId Get own project
 * @apiName getMyProject
 * @apiDescription Get a project of the logged in student including the xml.
 * @apiGroup Classroom Student
 *
 * @apiHeader {String} Authorization student token from /classroom/join with `Bearer` prefix.
 *
 * @apiParam {ObjectId} projectId the ID of the project
 *
 * @apiSuccess (Success 200) {String} message `Project found successfully.`
 * @apiSuccess (Success 200) {Object} project `{"_id": "...", "title": "Ampel", "xml": "<xml>...</xml>", "createdAt": "...", "updatedAt": "..."}`
 *
 * @apiError (On error) {Object} 404 `{"message": "Project not found."}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const getMyProject = async function (req, res) {
  try {
    if (!isValidId(req.params.projectId)) return notFound(res);
    const project = await ClassroomProject.findOne(
      ownFilter(req, { _id: req.params.projectId })
    ).lean();
    if (!project) return notFound(res);
    return res.status(200).send({
      message: "Project found successfully.",
      project: projectResponse(project),
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

/**
 * @api {post} /classroom/me/projects Create own project
 * @apiName postMyProject
 * @apiDescription Create a project for the logged in student. A student can have at most `maxProjectsPerStudent` projects (set by the teacher, default 10).
 * @apiGroup Classroom Student
 *
 * @apiHeader {String} Authorization student token from /classroom/join with `Bearer` prefix.
 *
 * @apiParam {String} title name of the project
 * @apiParam {String} [xml] XML-String of the blockly-content
 *
 * @apiSuccess (Success 201) {String} message `Project is successfully created.`
 * @apiSuccess (Success 201) {Object} project the created project
 *
 * @apiError (On error) {Object} 400 `{"message": "Title is required."}`, title longer than 100 characters or xml longer than 1000000 characters
 * @apiError (On error) {Object} 403 `{"message": "You can have at most 10 projects."}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const postMyProject = async function (req, res) {
  try {
    const title =
      typeof req.body.title === "string" ? req.body.title.trim() : "";
    if (!title) {
      return res.status(400).send({ message: "Title is required." });
    }
    const invalidTitle = titleError(title);
    if (invalidTitle) {
      return res.status(400).send({ message: invalidTitle });
    }
    if (req.body.xml !== undefined) {
      const invalidXml = xmlError(req.body.xml);
      if (invalidXml) {
        return res.status(400).send({ message: invalidXml });
      }
    }
    // Not atomic: concurrent requests can exceed the limit by a few
    // projects, which is fine for its purpose (bounding storage).
    const maxProjects = req.classroom.maxProjectsPerStudent;
    const count = await ClassroomProject.countDocuments(ownFilter(req));
    if (count >= maxProjects) {
      return res
        .status(403)
        .send({ message: `You can have at most ${maxProjects} projects.` });
    }
    const project = await new ClassroomProject(
      ownFilter(req, { title, xml: req.body.xml })
    ).save();
    return res.status(201).send({
      message: "Project is successfully created.",
      project: projectResponse(project),
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

/**
 * @api {put} /classroom/me/projects/:projectId Update own project
 * @apiName putMyProject
 * @apiDescription Update title and/or xml of a project of the logged in student.
 * @apiGroup Classroom Student
 *
 * @apiHeader {String} Authorization student token from /classroom/join with `Bearer` prefix.
 *
 * @apiParam {ObjectId} projectId the ID of the project
 * @apiParam {String} [title] name of the project
 * @apiParam {String} [xml] XML-String of the blockly-content
 *
 * @apiSuccess (Success 200) {String} message `Project is updated successfully.`
 * @apiSuccess (Success 200) {Object} project the updated project
 *
 * @apiError (On error) {Object} 400 `{"message": "Title must not be empty."}`, title longer than 100 characters or xml longer than 1000000 characters
 * @apiError (On error) {Object} 404 `{"message": "Project not found."}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const putMyProject = async function (req, res) {
  try {
    if (!isValidId(req.params.projectId)) return notFound(res);
    const update = {};
    if (req.body.title !== undefined) {
      const title =
        typeof req.body.title === "string" ? req.body.title.trim() : "";
      const invalidTitle = titleError(title);
      if (invalidTitle) {
        return res.status(400).send({ message: invalidTitle });
      }
      update.title = title;
    }
    if (req.body.xml !== undefined) {
      const invalidXml = xmlError(req.body.xml);
      if (invalidXml) {
        return res.status(400).send({ message: invalidXml });
      }
      update.xml = req.body.xml;
    }
    const project = await ClassroomProject.findOneAndUpdate(
      ownFilter(req, { _id: req.params.projectId }),
      update,
      { new: true }
    ).lean();
    if (!project) return notFound(res);
    return res.status(200).send({
      message: "Project is updated successfully.",
      project: projectResponse(project),
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

/**
 * @api {delete} /classroom/me/projects/:projectId Delete own project
 * @apiName deleteMyProject
 * @apiDescription Delete a project of the logged in student.
 * @apiGroup Classroom Student
 *
 * @apiHeader {String} Authorization student token from /classroom/join with `Bearer` prefix.
 *
 * @apiParam {ObjectId} projectId the ID of the project
 *
 * @apiSuccess (Success 200) {String} message `Project is successfully deleted.`
 *
 * @apiError (On error) {Object} 404 `{"message": "Project not found."}`
 * @apiError (On error) {Object} 500 Complications during querying the database.
 */
const deleteMyProject = async function (req, res) {
  try {
    if (!isValidId(req.params.projectId)) return notFound(res);
    const result = await ClassroomProject.deleteOne(
      ownFilter(req, { _id: req.params.projectId })
    );
    if (result.deletedCount === 0) return notFound(res);
    return res.status(200).send({
      message: "Project is successfully deleted.",
    });
  } catch (err) {
    return res.status(500).send(err);
  }
};

module.exports = {
  getMyProject,
  postMyProject,
  putMyProject,
  deleteMyProject,
};
