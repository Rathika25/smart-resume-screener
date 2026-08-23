const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-3.6-flash",
  generationConfig: {
    responseMimeType: "application/json"
  }
});

async function analyzeResume(resumeText, jobDescription) {
  const prompt = `
You are an intelligent resume screening assistant.

Analyze the candidate's resume against the provided job description.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Return ONLY valid JSON using exactly this structure:

{
  "name": "",
  "email": "",
  "skills": [],
  "education": "",
  "experience": "",
  "matchScore": 0,
  "breakdown": {
    "technicalSkills": 0,
    "experience": 0,
    "education": 0
  },
  "justification": ""
}

Rules:

1. Extract the candidate's actual full name from the resume.
2. Do not use a university name, company name, job title, section heading, or email as the candidate name.
3. Extract the candidate's email address if available.
4. Extract the important technical and professional skills from the resume.
5. Summarize the candidate's education.
6. Summarize relevant experience, internships and projects.
7. Give an overall job match score from 1 to 10.
8. Give separate scores from 1 to 10 for:
   - technicalSkills
   - experience
   - education
9. The overall score should reflect the candidate's suitability for the provided job description.
10. Explain the main strengths and gaps in the justification.
11. Do not invent information that is not present in the resume.
12. All scores must be numbers between 1 and 10.
13. If the candidate's name cannot be confidently identified, return an empty string.
14. Return valid JSON only.
`;

  const result = await model.generateContent(prompt);

  let text = result.response.text().trim();

  text = text.replace(/^```json\s*/i, "");
  text = text.replace(/^```\s*/i, "");
  text = text.replace(/\s*```$/i, "");

  return JSON.parse(text);
}

module.exports = analyzeResume;