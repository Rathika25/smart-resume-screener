const express = require("express");
const multer = require("multer");
const { PDFParse } = require("pdf-parse");
const fs = require("fs");

const Resume = require("../models/Resume");
const analyzeResume = require("../services/aiService");

const router = express.Router();

const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const fileName = file.originalname.toLowerCase();

    if (
      file.mimetype === "application/pdf" ||
      file.mimetype === "text/plain" ||
      fileName.endsWith(".pdf") ||
      fileName.endsWith(".txt")
    ) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Only PDF and TXT resume files are allowed."
        )
      );
    }
  }
});


/*
  Fallback name extraction.

  If Gemini doesn't return a name, we look
  at the beginning of the extracted resume text.
*/
function extractNameFromResume(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  for (const line of lines.slice(0, 10)) {
    const cleaned = line
      .replace(
        /^(resume|curriculum vitae|cv)\s*[:\-]?\s*/i,
        ""
      )
      .trim();

    /*
      Accept names such as:
      GOLLA RATHIKA
      Rathika Golla
      John Doe
    */

    if (
      /^[A-Za-z]+(?:\s+[A-Za-z]+){1,3}$/.test(
        cleaned
      ) &&
      cleaned.length <= 60
    ) {
      const lower = cleaned.toLowerCase();

      const unwanted = [
        "resume",
        "curriculum vitae",
        "computer science",
        "software engineer",
        "software developer",
        "student"
      ];

      if (
        !unwanted.some((word) =>
          lower.includes(word)
        )
      ) {
        return cleaned;
      }
    }
  }

  return "";
}


router.post(
  "/upload",
  upload.single("resume"),
  async (req, res) => {
    let filePath = null;

    try {
      const { jobDescription } = req.body;

      if (!req.file) {
        return res.status(400).json({
          message:
            "Please upload a PDF or TXT resume."
        });
      }

      filePath = req.file.path;

      if (
        !jobDescription ||
        !jobDescription.trim()
      ) {
        return res.status(400).json({
          message:
            "Please provide a job description."
        });
      }

      if (req.file.size === 0) {
        return res.status(400).json({
          message:
            "The uploaded resume is empty."
        });
      }

      let resumeText = "";

      if (
        req.file.mimetype ===
          "application/pdf" ||
        req.file.originalname
          .toLowerCase()
          .endsWith(".pdf")
      ) {
        const dataBuffer =
          fs.readFileSync(
            req.file.path
          );

        const parser = new PDFParse({
          data: dataBuffer
        });

        const result =
          await parser.getText();

        resumeText = result.text;

        await parser.destroy();
      } else {
        resumeText =
          fs.readFileSync(
            req.file.path,
            "utf-8"
          );
      }

      if (!resumeText.trim()) {
        return res.status(400).json({
          message:
            "No readable text was found in the resume."
        });
      }

      /*
        Send resume + job description to Gemini.
      */
      const aiResult =
        await analyzeResume(
          resumeText,
          jobDescription
        );

      /*
        Name priority:

        1. Gemini extracted name
        2. Name detected directly from resume
        3. File name
      */

      const extractedName =
        extractNameFromResume(
          resumeText
        );

      const fileNameFallback =
        req.file.originalname
          .replace(/\.[^/.]+$/, "")
          .replace(/[_-]+/g, " ")
          .trim();

      const candidateName =
        aiResult.name &&
        aiResult.name.trim()
          ? aiResult.name.trim()
          : extractedName ||
            fileNameFallback;


      const resume =
        await Resume.create({
          name: candidateName,

          email:
            aiResult.email || "",

          skills:
            Array.isArray(
              aiResult.skills
            )
              ? aiResult.skills
              : [],

          education:
            aiResult.education || "",

          experience:
            aiResult.experience || "",

          resumeText:

            resumeText,

          jobDescription:
            jobDescription,

          matchScore:
            Number(
              aiResult.matchScore
            ) || 0,

          breakdown: {
            technicalSkills:
              Number(
                aiResult
                  .breakdown
                  ?.technicalSkills
              ) || 0,

            experience:
              Number(
                aiResult
                  .breakdown
                  ?.experience
              ) || 0,

            education:
              Number(
                aiResult
                  .breakdown
                  ?.education
              ) || 0
          },

          justification:
            aiResult.justification ||
            ""
        });


      res.json({
        message:
          "Resume analyzed successfully",

        resumeId:
          resume._id,

        fileName:
          req.file.originalname,

        fileSize:
          req.file.size,

        text:
          resumeText,

        analysis: {
          ...aiResult,

          name:
            candidateName
        }
      });

    } catch (error) {
      console.error(
        "Resume processing error:",
        error
      );

      res.status(500).json({
        message:
          error.message ||
          "Error processing resume"
      });

    } finally {

      if (
        filePath &&
        fs.existsSync(filePath)
      ) {
        fs.unlinkSync(filePath);
      }

    }
  }
);


/*
  Candidate History
*/
router.get(
  "/candidates",
  async (req, res) => {
    try {

      const candidates =
        await Resume.find()
          .sort({
            createdAt: -1
          })
          .select(
            "name email skills education experience matchScore breakdown justification createdAt resumeText"
          );

      res.json(candidates);

    } catch (error) {

      console.error(
        "Candidate fetching error:",
        error
      );

      res.status(500).json({
        message:
          "Unable to fetch candidates."
      });
    }
  }
);


module.exports = router;