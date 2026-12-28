<div align="center">

# FacturaFacilPy

**Turn invoice photos into organized monthly VAT records for Paraguay**

![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-4.9-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)

[Features](#features) • [How it works](#how-it-works) • [Getting started](#getting-started) • [Configuration](#configuration) • [Project structure](#project-structure)

</div>

FacturaFacilPy is a web app for Paraguayan freelancers and small businesses that file IVA (VAT) every month with the DNIT, the national tax authority. Upload photos or PDFs of your invoices and Google Gemini reads them, sorts them into purchases and sales, and groups them by fiscal period. When the month closes, you export everything to Excel.

![Dashboard with tax credit, purchases, sales and monthly evolution](docs/screenshots/dashboard.png)

## Features

- **AI data extraction**: reads the RUC, timbrado, invoice number, date, amounts and IVA (10%, 5% and exempt) from JPG, PNG, HEIC or PDF files.
- **Automatic classification**: compares the RUCs on the invoice with yours to tell purchases from sales.
- **Error checks**: flags duplicates, documents that are not invoices and invoices that do not belong to you.
- **Manual review**: view the original file and correct any extracted field.
- **Dashboard**: IVA balance, purchases, sales, top suppliers and trends over time.
- **Excel export**: one workbook per period with purchases, sales and summary sheets.
- **Sign-in**: email and password, or Google.

| Upload invoices | Review a fiscal period |
| --- | --- |
| ![Invoice upload page](docs/screenshots/invoice_upload.png) | ![Fiscal period detail with Excel export](docs/screenshots/periodo_fiscal.png) |

## How it works

```mermaid
flowchart LR
    U[Browser] --> N[Nginx]
    N --> F[React app]
    N --> B[FastAPI]
    B --> P[(PostgreSQL)]
    B --> M[(MinIO)]
    B --> G[Google Gemini]
```

1. You upload up to 10 files at a time, 10 MB each. The originals are stored in MinIO.
2. A background task sends each file to Gemini, with automatic retries if it fails.
3. The API checks the RUC, looks for duplicates and assigns the invoice to its fiscal period.
4. You review the results, fix what needs fixing and download the Excel file.

> [!IMPORTANT]
> AI extraction can make mistakes. Check the data before using it in a tax filing.

## Getting started

You need:

- [Docker](https://docs.docker.com/get-docker/) with Docker Compose
- A PostgreSQL database. Docker Compose does **not** start one for you.
- A [Gemini API key](https://ai.google.dev/)
- A [Google OAuth client ID](https://console.cloud.google.com/apis/credentials), only for Google sign-in

### Run with Docker

1. Clone the repository and create your environment file:

   ```bash
   git clone https://github.com/Fawaen/FacturaFacilPy.git
   cd FacturaFacilPy
   cp .env.example .env
   ```

2. Edit `.env`. To run it locally, set at least these values, plus your own passwords and keys:

   ```dotenv
   HOST=http://localhost
   POSTGRES_HOST=host.docker.internal
   GEMINI_API_KEY=your-key
   AI_MODEL=a-current-gemini-model
   ```

   `host.docker.internal` reaches a PostgreSQL server running on your own machine with Docker Desktop. For a remote database, use its hostname.

3. Start the services:

   ```bash
   docker compose up -d --build
   ```

4. Open <http://localhost>.

The API creates its tables on startup. To load the subscription plans too, run [backend/migrations.sql](backend/migrations.sql) against your database.

> [!NOTE]
> `POSTGRES_HOST` is not in `.env.example`, so you need to add it. The example `AI_MODEL` (`gemini-1.5-flash`) has been shut down, so pick one from the [current list](https://ai.google.dev/gemini-api/docs/models). The Docker setup connects to PostgreSQL on port 5432.

### Run without Docker

You need Python 3.11, Node.js 18, PostgreSQL and a MinIO server.

**Backend**

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # then fill in the values
uvicorn main:app --reload --env-file .env
```

> [!TIP]
> Set `MINIO_ENDPOINT` without the protocol, for example `localhost:9000`. The API adds `http://` itself.

**Frontend**

```bash
cd frontend
npm install
cp .env.example .env
npm start
```

The app runs at <http://localhost:3000> and the interactive API docs at <http://localhost:8000/docs>.

## Configuration

These variables go in the `.env` file at the root when you use Docker.

| Variable | Description |
| --- | --- |
| `HOST` | Public base URL, including the protocol. Other URLs are built from it. |
| `REACT_APP_BACKEND_URL` | API URL used by the browser |
| `FRONTEND_URL` | Origin allowed by CORS |
| `REACT_APP_GOOGLE_CLIENT_ID` | Google OAuth client ID (optional) |
| `POSTGRES_HOST`, `POSTGRES_DB` | Database host and name |
| `POSTGRES_USER`, `POSTGRES_PASSWORD` | Database credentials |
| `SECRET_KEY` | Long random string used to sign session tokens |
| `GEMINI_API_KEY`, `AI_MODEL` | Gemini key and the [model](https://ai.google.dev/gemini-api/docs/models) to use |
| `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY` | MinIO credentials |
| `MINIO_BUCKET_NAME` | Bucket for the original files, created automatically |
| `MINIO_PUBLIC_ENDPOINT` | Public URL used to open the original files |

> [!WARNING]
> Never commit your `.env` file. The Compose setup runs both apps in development mode, so review it before exposing it to the internet.

## Project structure

```text
backend/
  main.py            FastAPI entry point
  migrations.sql     Schema and initial subscription plans
  app/
    routers/         API endpoints
    services/        Gemini, Excel, storage and RUC validation
    crud/            Database queries
    models/          SQLAlchemy models
    schemas/         Pydantic schemas
frontend/src/
  pages/             Application screens
  components/        Dashboard, invoice and shared UI components
  api/               API client
nginx/               Reverse proxy configuration
docker-compose.yml   Nginx, frontend, backend and MinIO
```
