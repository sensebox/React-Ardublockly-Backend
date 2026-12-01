const mongoose = require("mongoose");
const { Schema } = mongoose;

const gallerySchema = new Schema(
  {
    _id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String },
    xml: { type: String },
    creator: { type: String },
    boards: { type: [String], default: undefined },
  },
  {
    timestamps: true,
    collection: "galleries",
  }
);

const ALLOWED_BOARDS = ["MCU", "MCU:MINI", "MCU-S2", "MCU-EYE"];

// Returns a deduplicated list of known board ids, or undefined if `boards` is not an array.
const sanitizeBoards = (boards) =>
  Array.isArray(boards)
    ? [...new Set(boards.filter((b) => ALLOWED_BOARDS.includes(b)))]
    : undefined;

module.exports = mongoose.model("Gallery", gallerySchema);
module.exports.sanitizeBoards = sanitizeBoards;
module.exports.ALLOWED_BOARDS = ALLOWED_BOARDS;
