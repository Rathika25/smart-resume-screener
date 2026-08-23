import { useEffect, useState } from "react";
import "./App.css";

function getScoreClass(score) {
  if (score >= 8) {
    return "score-good";
  }

  if (score >= 5) {
    return "score-medium";
  }

  return "score-low";
}

function App() {
  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [showText, setShowText] = useState(false);

  const loadCandidates = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/resumes/candidates"
      );

      if (!response.ok) {
        throw new Error("Unable to load candidates.");
      }

      const data = await response.json();
      setCandidates(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadCandidates();
  }, []);

  const handleFile = (file) => {
    if (!file) {
      return;
    }

    const fileName = file.name.toLowerCase();

    const isPDF =
      file.type === "application/pdf" ||
      fileName.endsWith(".pdf");

    const isTXT =
      file.type === "text/plain" ||
      fileName.endsWith(".txt");

    if (!isPDF && !isTXT) {
      alert("Please upload only a PDF or TXT resume.");
      return;
    }

    if (file.size === 0) {
      alert("The selected file is empty.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Resume size must be less than 5 MB.");
      return;
    }

    setResume(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);

    const file = event.dataTransfer.files[0];
    handleFile(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!resume) {
      alert("Please upload a resume.");
      return;
    }

    if (!jobDescription.trim()) {
      alert("Please enter a job description.");
      return;
    }

    const formData = new FormData();

    formData.append("resume", resume);
    formData.append("jobDescription", jobDescription);

    try {
      setLoading(true);
      setResult(null);
      setSelectedCandidate(null);
      setShowText(false);

      const response = await fetch(
        "http://localhost:5000/api/resumes/upload",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to analyze resume."
        );
      }

      setResult(data);
      await loadCandidates();
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const analysis = result?.analysis;

  return (
    <div className="app">

      {/* HEADER */}

      <header className="topbar">
        <h1>Smart Resume Screener</h1>

        <p>
          AI-powered resume screening and job matching
        </p>

        <div className="status">
          <span></span>
          AI Screening
        </div>
      </header>


      <main className="dashboard">

        {/* SCREEN A CANDIDATE */}

        <section className="screening-card">

          <div className="section-heading screening-heading">
            <div>
              <h2>Screen a Candidate</h2>

              <p>
                Upload a resume and compare it with the target job description.
              </p>
            </div>
          </div>


          <form onSubmit={handleSubmit}>

            {/* DROPZONE */}

            <div
              className={`dropzone ${
                dragging ? "dragging" : ""
              } ${
                resume ? "has-file" : ""
              }`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >

              <input
                id="resumeInput"
                type="file"
                accept=".pdf,.txt"
                onChange={(event) =>
                  handleFile(event.target.files[0])
                }
              />

              <label htmlFor="resumeInput">

                <div className="upload-icon">
                  ↑
                </div>

                {resume ? (
                  <>
                    <strong>{resume.name}</strong>

                    <span>
                      {(resume.size / 1024).toFixed(1)} KB
                    </span>

                    <small>
                      Click to choose another file
                    </small>
                  </>
                ) : (
                  <>
                    <strong>
                      Drag & drop your resume here
                    </strong>

                    <span>
                      or click to browse
                    </span>

                    <small>
                      PDF or TXT • Maximum 5 MB
                    </small>
                  </>
                )}

              </label>

            </div>


            {/* JOB DESCRIPTION */}

            <div className="job-section">

              <label htmlFor="jobDescription">
                Job Description
              </label>

              <textarea
                id="jobDescription"
                rows="8"
                placeholder="Paste the job description here..."
                value={jobDescription}
                onChange={(event) =>
                  setJobDescription(event.target.value)
                }
              />

              <div className="character-count">
                {jobDescription.length} characters
              </div>

            </div>


            <button
              className="analyze-button"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Analyzing...
                </>
              ) : (
                <>
                  Analyze Resume
                  <span>→</span>
                </>
              )}
            </button>

          </form>

        </section>


        {/* LOADING */}

        {loading && (
          <section className="results-card loading-card">

            <div className="loading-message">

              <div className="large-spinner"></div>

              <h3>Analyzing candidate...</h3>

              <p>
                Extracting resume information and comparing it with
                the job description.
              </p>

            </div>

            <div className="skeleton-grid">
              <div className="skeleton"></div>
              <div className="skeleton"></div>
              <div className="skeleton"></div>
            </div>

          </section>
        )}


        {/* RESULT */}

        {analysis && !loading && (
          <section className="results-card">

            <div className="result-header">

              <div>

                <span className="eyebrow">
                  SCREENING RESULT
                </span>

                <h2>
                  {analysis.name || result.fileName}
                </h2>

                {analysis.email && (
                  <p>{analysis.email}</p>
                )}

              </div>


              <div
                className={`score-circle ${getScoreClass(
                  analysis.matchScore
                )}`}
              >
                <strong>
                  {analysis.matchScore}
                </strong>

                <span>/10</span>
              </div>

            </div>


            <div className="score-label">

              <span
                className={`score-badge ${getScoreClass(
                  analysis.matchScore
                )}`}
              >
                {analysis.matchScore >= 8
                  ? "Strong Match"
                  : analysis.matchScore >= 5
                  ? "Moderate Match"
                  : "Low Match"}
              </span>

              <span>Overall job fit</span>

            </div>


            {/* MATCH BREAKDOWN */}

            <div className="breakdown">

              <h3>Match Breakdown</h3>

              <div className="breakdown-grid">

                <div className="breakdown-item">

                  <div>
                    <span>Technical Skills</span>

                    <strong>
                      {analysis.breakdown?.technicalSkills}/10
                    </strong>
                  </div>

                  <div className="progress">
                    <div
                      style={{
                        width: `${
                          (analysis.breakdown?.technicalSkills || 0) * 10
                        }%`
                      }}
                    ></div>
                  </div>

                </div>


                <div className="breakdown-item">

                  <div>
                    <span>Experience</span>

                    <strong>
                      {analysis.breakdown?.experience}/10
                    </strong>
                  </div>

                  <div className="progress">
                    <div
                      style={{
                        width: `${
                          (analysis.breakdown?.experience || 0) * 10
                        }%`
                      }}
                    ></div>
                  </div>

                </div>


                <div className="breakdown-item">

                  <div>
                    <span>Education Fit</span>

                    <strong>
                      {analysis.breakdown?.education}/10
                    </strong>
                  </div>

                  <div className="progress">
                    <div
                      style={{
                        width: `${
                          (analysis.breakdown?.education || 0) * 10
                        }%`
                      }}
                    ></div>
                  </div>

                </div>

              </div>

            </div>


            {/* INFORMATION */}

            <div className="info-grid">

              <div className="info-card">

                <h3>Skills</h3>

                <div className="skills">
                  {analysis.skills?.map(
                    (skill, index) => (
                      <span
                        className="skill-pill"
                        key={index}
                      >
                        {skill}
                      </span>
                    )
                  )}
                </div>

              </div>


              <div className="info-card">

                <h3>Education</h3>

                <p>
                  {analysis.education || "Not available"}
                </p>

              </div>


              <div className="info-card">

                <h3>Experience</h3>

                <p>
                  {analysis.experience || "Not available"}
                </p>

              </div>


              <div className="info-card">

                <h3>Screening Justification</h3>

                <p>
                  {analysis.justification}
                </p>

              </div>

            </div>


            {/* EXTRACTED TEXT */}

            <div className="raw-text">

              <button
                type="button"
                onClick={() =>
                  setShowText(!showText)
                }
              >
                {showText
                  ? "Hide Extracted Text ↑"
                  : "View Extracted Text ↓"}
              </button>

              {showText && (
                <pre>{result.text}</pre>
              )}

            </div>

          </section>
        )}


        {/* CANDIDATE HISTORY */}

        <section className="candidates-card">

          <div className="section-heading history-heading">

            <div>
              <h2>Candidate History</h2>
            </div>

            <div className="candidate-count">
              {candidates.length}
            </div>

          </div>


          {candidates.length === 0 ? (
            <div className="empty-state">
              No candidates have been screened yet.
            </div>
          ) : (
            <div className="table-container">

              <table>

                <thead>

                  <tr>
                    <th>Candidate</th>
                    <th>Skills</th>
                    <th>Technical</th>
                    <th>Experience</th>
                    <th>Education</th>
                    <th>Overall</th>
                  </tr>

                </thead>


                <tbody>

                  {candidates.map((candidate) => (

                    <tr
                      key={candidate._id}
                      className="candidate-row"
                      onClick={() =>
                        setSelectedCandidate(candidate)
                      }
                    >

                      <td>

                        <strong>
                          {candidate.name || "Candidate"}
                        </strong>

                        {candidate.email && (
                          <small>
                            {candidate.email}
                          </small>
                        )}

                      </td>


                      <td>

                        <span>
                          {candidate.skills
                            ?.slice(0, 3)
                            .join(", ")}

                          {candidate.skills?.length > 3 &&
                            "..."}
                        </span>

                      </td>


                      <td>
                        {candidate.breakdown?.technicalSkills || 0}/10
                      </td>


                      <td>
                        {candidate.breakdown?.experience || 0}/10
                      </td>


                      <td>
                        {candidate.breakdown?.education || 0}/10
                      </td>


                      <td>

                        <span
                          className={`table-score ${getScoreClass(
                            candidate.matchScore || 0
                          )}`}
                        >
                          {candidate.matchScore || 0}/10
                        </span>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>
          )}


          {/* SELECTED CANDIDATE DETAILS */}

          {selectedCandidate && (

            <div className="candidate-details">

              <div className="details-header">

                <div>

                  <span className="eyebrow">
                    CANDIDATE DETAILS
                  </span>

                  <h3>
                    {selectedCandidate.name || "Candidate"}
                  </h3>

                  {selectedCandidate.email && (
                    <p>
                      {selectedCandidate.email}
                    </p>
                  )}

                </div>


                <button
                  className="close-details"
                  onClick={() =>
                    setSelectedCandidate(null)
                  }
                >
                  ×
                </button>

              </div>


              <div className="details-score-grid">

                <div className="detail-score">

                  <span>Overall Match</span>

                  <strong>
                    {selectedCandidate.matchScore || 0}/10
                  </strong>

                </div>


                <div className="detail-score">

                  <span>Technical Skills</span>

                  <strong>
                    {selectedCandidate.breakdown?.technicalSkills || 0}/10
                  </strong>

                </div>


                <div className="detail-score">

                  <span>Experience</span>

                  <strong>
                    {selectedCandidate.breakdown?.experience || 0}/10
                  </strong>

                </div>


                <div className="detail-score">

                  <span>Education</span>

                  <strong>
                    {selectedCandidate.breakdown?.education || 0}/10
                  </strong>

                </div>

              </div>


              <div className="details-section">

                <h4>Skills</h4>

                <div className="skills">

                  {selectedCandidate.skills?.length > 0 ? (
                    selectedCandidate.skills.map(
                      (skill, index) => (
                        <span
                          className="skill-pill"
                          key={index}
                        >
                          {skill}
                        </span>
                      )
                    )
                  ) : (
                    <span className="muted">
                      No skills extracted.
                    </span>
                  )}

                </div>

              </div>


              <div className="details-section">

                <h4>Screening Justification</h4>

                <p className="justification">

                  {selectedCandidate.justification ||
                    "No justification available for this candidate."}

                </p>

              </div>

            </div>

          )}

        </section>

      </main>


      <footer>
        Smart Resume Screener • AI-assisted candidate evaluation
      </footer>

    </div>
  );
}

export default App;