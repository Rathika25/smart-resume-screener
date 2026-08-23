# Smart Resume Screener

A full-stack application built to automate resume screening by parsing candidate PDFs, extracting key profile data, and evaluating overall job fit against a given job description using Gemini.

## Demo Video

* **Walkthrough:** [Watch 2-Minute Demo Video](https://drive.google.com/file/d/19fUAJ-cW_Eqlx-Ietc91C0Vb3pvc-lVU/view?usp=drivesdk)

## Key Features

* **PDF Parsing:** Automatically extracts structured plain text from candidate resume uploads using `pdf-parse`.
* **AI Match Evaluation:** Uses Gemini API to evaluate candidate fit across Technical Skills, Experience, and Education categories.
* **Structured JSON Scoring:** Generates overall match scores (1–10) accompanied by concise text justifications.
* **Database Persistence:** Automatically saves parsed candidate profiles and evaluation results into MongoDB.
* **Candidate History Table:** Displays previously evaluated candidates directly on the dashboard.

## System Architecture

* **Frontend:** React (Vite), Axios, Custom CSS
* **Backend:** Node.js, Express.js
* **Database:** MongoDB (Mongoose)
* **AI Engine:** Google Gemini API (`@google/genai`)
* **File Handling:** Multer & `pdf-parse`

## LLM Evaluation Strategy

The backend processes raw PDF text and passes it alongside the job description into Gemini. The prompt instructs the model to return structured JSON containing extracted metadata and numerical match scores.