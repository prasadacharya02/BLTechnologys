# BL Technologys – Website

A modern, responsive website for **BL Technologys**, built using Next.js. The project brings the company's services, business information and customer enquiry experience together in one place.

## About the Project

This project is a Next.js implementation of the BL Technologys website. It focuses on providing a clean user experience, easy navigation, responsive layouts and a structured platform for managing customer interactions.

The application includes public-facing pages along with dedicated account areas for administrators, clients and partners.

## Features

- Responsive and user-friendly interface.
- Home, About, Services, FAQ and Contact pages.
- Company services catalogue.
- Client and Partner registration.
- Shared login and account management.
- Administrator dashboard.
- Client service enquiry submission and tracking.
- Partner account dashboard.
- Contact and enquiry forms.
- Search engine optimization (SEO) support.
- Structured navigation across the website.

## Technology Stack

- **Frontend:** Next.js, React.js, JavaScript
- **Styling:** CSS
- **Backend:** Next.js API Routes
- **Database:** MongoDB Atlas
- **Authentication:** Session-based authentication
- **Testing:** Jest

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js 20.19 or newer
- npm
- MongoDB Atlas account for database-backed functionality

### Installation

Clone the repository:

```bash
git clone <repository-url>
```

Navigate to the project directory:

```bash
cd next-app
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in the project root and configure the required environment variables using `.env.example` as a reference.

Start the development server:

```bash
npm run dev
```

Open your browser and visit:

http://localhost:3001

## Project Structure

```text
next-app/
├── app/
│   ├── about/
│   ├── admin/
│   ├── api/
│   ├── client/
│   ├── contact/
│   ├── partner/
│   ├── services/
│   └── page.js
├── components/
├── data/
├── lib/
├── public/
├── scripts/
├── tests/
├── package.json
└── README.md
```

## Running Tests

Run the test suite:

```bash
npm test
```

Create a production build:

```bash
npm run build
```

Start the production application:

```bash
npm run start
```

## Project Status

The Next.js application has completed its development and local testing checkpoints.

Database-backed functionality requires the appropriate environment configuration. Production deployment and final integration verification are separate steps.

## Developer

**Developed by Prasad Acharya**

## Acknowledgement

Developed for BL Technologys as part of a website development project.

---

*© BL Technologys. All rights reserved.*| Designed & Developed by VISIONEX
