const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: ""
    },

    email: {
      type: String,
      default: ""
    },

    skills: {
      type: [String],
      default: []
    },

    education: {
      type: String,
      default: ""
    },

    experience: {
      type: String,
      default: ""
    },

    resumeText: {
      type: String,
      default: ""
    },

    jobDescription: {
      type: String,
      default: ""
    },

    matchScore: {
      type: Number,
      default: 0
    },

    breakdown: {
      technicalSkills: {
        type: Number,
        default: 0
      },

      experience: {
        type: Number,
        default: 0
      },

      education: {
        type: Number,
        default: 0
      }
    },

    justification: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Resume", resumeSchema);