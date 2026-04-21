# FacturaFacilPy

### AI-Powered VAT Declaration Automation for Paraguay

[![Python](https://img.shields.io/badge/Python-3.9%2B-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-13%2B-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://postgresql.org)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://docker.com)
[![Google Gemini](https://img.shields.io/badge/Google-Gemini_Vision-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

---

**FacturaFacilPy** is a full-stack SaaS platform that eliminates the manual work behind monthly IVA (VAT) tax filings in Paraguay. Upload invoice images or PDFs, let Google Gemini Vision extract all the structured data automatically, review the results in a clean dashboard, and export a DNIT-ready Excel file in seconds.

> Built for Paraguayan businesses and freelancers who need to submit monthly declarations to the **DNIT** (Dirección Nacional de Impuestos Tributarios).

---

## ✨ Features

- **🤖 AI Invoice Extraction** — Google Gemini Vision reads invoice images and PDFs, extracting RUC, timbrado, amounts, tax rates (5%, 10%, exempt), and more
- **📂 Drag-and-Drop Upload** — Batch upload JPG, PNG, or PDF invoices with a simple drag-and-drop interface (up to 10 MB per file)
- **⚙️ Async Background Processing** — Invoices are processed in the background; real-time job tracking keeps you informed of every status change
- **📊 KPI Dashboard** — Visual breakdown of purchases, sales, IVA amounts by rate, top suppliers, and month-over-month trends
- **📥 DNIT-Ready Excel Export** — One click generates an `.xlsx` file formatted for submission to Paraguay's tax authority
- **🔐 Flexible Authentication** — Email/password registration or one-click Google OAuth2, with mandatory RUC profile completion
- **🔍 Duplicate Detection** — Prevents re-importing the same invoice using date + invoice number + RUC fingerprinting
- **💳 Subscription Plans** — Tiered quota system (Free, Pro, Business) enforced at the API level
- **🛠️ Manual Override** — Review and edit any extracted field directly in the UI if OCR needs a correction

---

## 📸 Screenshots

> **Note for contributors:** Run the app and place screenshots in `docs/screenshots/` matching the filenames below.

<table>
  <tr>
    <td align="center"><b>Dashboard</b></td>
    <td align="center"><b>Invoice Upload</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/dashboard.png" alt="Dashboard" width="480"/></td>
    <td><img src="docs/screenshots/upload.png" alt="Invoice Upload" width="480"/></td>
  </tr>
  <tr>
    <td align="center"><b>Invoice Management</b></td>
    <td align="center"><b>Tax Declaration</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/facturas.png" alt="Invoice Management" width="480"/></td>
    <td><img src="docs/screenshots/declaraciones.png" alt="Tax Declaration" width="480"/></td>
  </tr>
</table>

---

## 🏗️ Architecture

```
┌─────────────┐        ┌─────────────────────────────────────────┐
│   Browser   │──────▶│               Nginx (Reverse Proxy)      │
└─────────────┘        └────────────┬────────────────┬───────────┘
                                    │                │
                          ┌─────────▼──────┐  ┌──────▼──────────┐
                          │  React Frontend │  │  FastAPI Backend │
                          │  (TypeScript)   │  │  (Python 3.9+)  │
                          └────────────────┘  └──────┬──────────┘
                                                      │
                    ┌─────────────────────────────────┼──────────────┐
                    │                                 │              │
              ┌─────▼──────┐                ┌────────▼────┐  ┌──────▼──────┐
              │ PostgreSQL  │                │    MinIO    │  │Google Gemini│
              │  (Database) │                │  (Storage)  │  │ Vision API  │
              └────────────┘                └────────────┘  └────────────┘
```

### Invoice Processing Pipeline

```
[Upload] ──▶ [Async Job Created] ──▶ [Gemini Vision OCR]
                                              │
                        ┌─────────────────────┼──────────────────────┐
                        │                     │                      │
                  [RUC Match ✓]        [Duplicate ✗]         [OCR Failed ✗]
                        │                     │                      │
               [procesada_ok]     [error_ruc_no_coincide]   [requiere_revision_manual]
                        │
               [Ready for Export]
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | FastAPI 0.115, Python 3.9+, SQLAlchemy 2.0, Pydantic 2, Uvicorn |
| **Frontend** | React 18, TypeScript, TailwindCSS 3.3, TanStack Query, React Router v6 |
| **AI / OCR** | Google Gemini Vision API (`google-genai`) |
| **File Storage** | MinIO (S3-compatible) via `boto3` |
| **Authentication** | JWT (python-jose) + Google OAuth2 (`react-oauth/google`) |
| **Infrastructure** | Docker Compose, Nginx reverse proxy |
| **Excel Output** | `openpyxl` — DNIT-compliant `.xlsx` generation |
| **Async Jobs** | `fastapi-taskflow` for non-blocking invoice processing |

---

## 🚀 Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) & Docker Compose
- A [Google Gemini API key](https://ai.google.dev/) (free tier available)
- A [Google OAuth2 Client ID](https://console.cloud.google.com/) (optional, for Google login)

### Quick Start with Docker (Recommended)

```bash
# 1. Clone the repository
git clone https://github.com/your-username/FacturaFacilPy.git
cd FacturaFacilPy

# 2. Configure environment variables
cp .env.example .env
# Edit .env and fill in your API keys (see table below)

# 3. Start all services
docker-compose up -d
```

Open your browser:
- **App:** http://localhost:3000
- **API Docs (Swagger):** http://localhost:8000/docs
- **MinIO Console:** http://localhost:9001

### Environment Variables

| Variable | Description | Required |
|---|---|---|
| `POSTGRES_USER` | PostgreSQL username | Yes |
| `POSTGRES_PASSWORD` | PostgreSQL password | Yes |
| `POSTGRES_DB` | Database name | Yes |
| `SECRET_KEY` | JWT signing secret (use a long random string) | Yes |
| `GEMINI_API_KEY` | Google Gemini Vision API key | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth2 Client ID | No |
| `MINIO_ROOT_USER` | MinIO access key | Yes |
| `MINIO_ROOT_PASSWORD` | MinIO secret key | Yes |
| `REACT_APP_API_URL` | Backend API URL for the frontend | Yes |

### Manual Setup (without Docker)

<details>
<summary>Backend</summary>

```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set up .env then run:
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
</details>

<details>
<summary>Frontend</summary>

```bash
cd frontend
npm install

# Create frontend/.env with REACT_APP_API_URL=http://localhost:8000/api/v1
npm start
```
</details>

---

## 📖 How It Works

1. **Register** with your email and Paraguayan RUC (tax ID), or sign in with Google
2. **Upload** invoice images or PDFs — drag-and-drop or file picker, bulk uploads supported
3. **AI Processing** runs in the background — Gemini Vision extracts all tax fields automatically
4. **Review** extracted data on the invoices page; manually correct any field if needed
5. **Declare** — select a fiscal period, review the IVA breakdown summary, and export the DNIT-formatted Excel file

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m 'feat: add your feature'`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<p align="center">Made with ❤️ for Paraguay 🇵🇾</p>
