# Content Generation Platform

Monorepo for a full-stack content generation workflow:

- Backend API in Go (Beego) that accepts CSV uploads, generates SEO content via Groq, and stores artifacts in S3-compatible storage (MinIO/AWS S3).
- Frontend app in React (Vite) that submits generation jobs to the backend.
- Docker Compose setup for running frontend, backend, and MinIO together.

## Content Outline

- [Repository Structure](#repository-structure)
- [Backend Folder Structure](#backend-folder-structure)
- [Frontend Folder Structure](#frontend-folder-structure)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick Start (Docker Compose)](#quick-start-docker-compose)
- [API](#api)
- [CSV Requirements](#csv-requirements)
- [Generated Storage Paths](#generated-storage-paths)
- [Environment Reference](#environment-reference)
- [Notes](#notes)

## Repository Structure

```text
content-gen/
├── backend/         # Go API service
├── frontend/        # React + Vite client
├── docker-compose.yml
└── README.md
```

## Backend Folder Structure

```text
backend/
├── conf/            # Backend runtime configuration files
├── controllers/     # HTTP handlers for API endpoints
├── models/          # Data models used by the service
├── pkg/             # External service clients and shared packages
├── routers/         # Route definitions and endpoint mapping
├── services/        # Core business logic and processing flow
```

## Frontend Folder Structure

```text
frontend/
├── public/          # Static assets served directly
├── src/             # React source code and UI logic
```

## Tech Stack

- Backend: Go, Beego v2, AWS SDK v2, Groq OpenAI-compatible API
- Frontend: React, Vite
- Storage: MinIO (local), AWS S3 compatible
- Orchestration: Docker Compose

## Prerequisites

- Docker and Docker Compose
- (Optional for local dev) Go 1.25+
- (Optional for local dev) Node.js 20+ and npm
- Groq API key

## Quick Start (Recommended: Docker Compose)

1. Clone the repository:

```bash
git clone https://github.com/Rai321han/content-gen.git

cd content-gen
```

2. From the repo root, ensure backend config exists.

```bash
cp backend/conf/app-sample.conf backend/conf/app.conf
```

3. Update `backend/conf/app.conf`:

Update the values as needed:

- `bucket_name`: S3 or MinIO bucket used to store generated files
- `aws_endpoint`: S3-compatible endpoint such as `http://minio:9000`
- `aws_access_key`: storage access key
- `aws_secret_key`: storage secret key
- `aws_region`: AWS region or a local value such as `us-east-1`
- `groq_api_key`: Groq API key
- `groq_model`: model name used for content generation
- `groq_base_url`: Groq OpenAI-compatible base URL
- `temperature`: model temperature
- `max_output_tokens`: maximum tokens for generated output
- `frontend_url`: URL of the frontend application for CORS configuration

4. Create frontend env file:

```bash
cp frontend/.env.example frontend/.env
```

5. Set backend API URL in `frontend/.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

6. Start everything:

```bash
docker compose up --build
```

7. Open services:

- Frontend: http://localhost:5173
- Backend API: http://localhost:8080
- MinIO API: http://localhost:9000
- MinIO Console: http://localhost:9001

8. In MinIO Console, create the bucket defined by `bucket_name` before submitting jobs.

## API

### Create Job

- Method: `POST`
- Endpoint: `/api/v1/job`
- Content-Type: `multipart/form-data`

Required form fields:

- `title`: prompt template for title
- `description`: prompt template for description
- `site`: site identifier used in S3 path construction
- `file`: CSV file

Example:

```bash
curl -X POST http://localhost:8080/api/v1/job \
	-F 'title=Write an SEO title for {PropertyName}' \
	-F 'description=Write an SEO description for {PropertyDescription}' \
	-F 'site=example-site' \
	-F 'file=@backend/test.csv'
```

Success response:

- `204 No Content`

## CSV Requirements

CSV header must be exactly:

```csv
id,title,description
```

Rules:

- At least one data row
- `id` values must be unique
- No empty values in any row field

Example:

```csv
id,title,description
101,Sample Property,Spacious apartment near city center
102,Modern Home,Natural light and open-plan layout
```

## Generated Storage Paths

For each submitted `site` value, objects are written to:

- `<site>/details/input/input.json`
- `<site>/details/output/output.json`
- `<site>/details/<id>.json`

## Environment Reference

### Backend (`backend/conf/app.conf`)

- `bucket_name`: S3/MinIO bucket for generated files
- `aws_endpoint`: S3-compatible endpoint
- `aws_access_key`, `aws_secret_key`, `aws_region`
- `groq_api_key`, `groq_model`, `groq_base_url`
- `temperature`, `max_output_tokens`
- `frontend_url`: CORS allowed origin

### Frontend (`frontend/.env`)

- `VITE_API_BASE_URL`: backend base URL

## Notes

- Do not commit real API keys or credentials.
- The frontend env example file is named `.env.example` in this repo.
