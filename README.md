Cloud Monitoring Dashboard

A real-time infrastructure monitoring dashboard built using React, TypeScript, FastAPI, PostgreSQL, and Docker Compose.

Overview

Cloud Monitoring Dashboard provides a web-based interface to monitor system resource utilization, including CPU, memory, and disk usage. It collects monitoring metrics, stores historical records in PostgreSQL, and visualizes performance through interactive charts.

Features

Real-time CPU utilization monitoring

Memory usage monitoring

Disk utilization monitoring

Historical metrics storage using PostgreSQL

Interactive performance charts using Recharts

Automatic dashboard refresh every 5 seconds

REST API built with FastAPI

Containerized application using Docker

Multi-container orchestration using Docker Compose

Tech Stack

Component

Technology

Frontend

React, TypeScript, Vite

Charts

Recharts

Icons

Lucide React

Backend

Python, FastAPI

System Metrics

psutil

Database

PostgreSQL 16

Containerization

Docker

Orchestration

Docker Compose

Architecture
React Dashboard
          Port 5173
              |
              v
        FastAPI Backend
          Port 8000
              |
              v
          PostgreSQL
          Port 5432
Project Structure
cloud-monitoring-dashboard/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   └── main.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   └── main.tsx
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml
├── .gitignore
└── README.md
Getting Started

Prerequisites

Docker Desktop

Docker Compose

Installation

Clone the repository:
git clone https://github.com/shlokvyas45/cloud-monitoring-dashboard.git


Navigate into the project:

cd cloud-monitoring-dashboard
Start the application:

docker compose up -d --build

Access the Application

Service

URL

Dashboard

http://localhost:5173

Backend API

http://localhost:8000

API Documentation

http://localhost:8000/docs

Health Check

http://localhost:8000/health

Historical Metrics

http://localhost:8000/metrics/history

Stop the Application

docker compose down

To stop the application while preserving database data, do not add the -v option.

API Endpoints

Endpoint

Description

GET /

API welcome message

GET /health

Backend health status

GET /metrics

Current system metrics

GET /metrics/history

Historical monitoring records

Database

PostgreSQL stores historical monitoring information in the system_metrics table.

Recorded fields include:

Timestamp

CPU usage

Memory usage

Disk usage

Future Improvements

Host-level monitoring agent

Cloud infrastructure monitoring

User authentication and authorization

Alert notifications for resource thresholds

More detailed historical analytics

Deployment to a cloud platform

Author

Shlok Vyas

GitHub: https://github.com/shlokvyas45

Built as a hands-on cloud computing and infrastructure monitoring project.