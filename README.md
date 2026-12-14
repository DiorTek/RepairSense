
# RepairSense

RepairSense is a campus maintenance ticketing and management system designed to streamline the reporting, monitoring, and resolution of maintenance concerns within an educational institution. The system provides a centralized platform that facilitates communication between users and administrators while improving the efficiency and transparency of campus maintenance operations.

## Project Overview

RepairSense aims to replace conventional maintenance reporting methods with a structured digital solution. It enables users to submit maintenance requests, monitor ticket progress, and access previous reports while allowing administrators to efficiently manage and resolve reported concerns.

## System Features

- User Authentication — Provides login and registration functionality for authorized system access.
- Maintenance Ticket Submission — Enables users to report campus maintenance concerns.
- AI Categorization — Aims to automatically classify reported maintenance issues into appropriate categories.
- Priority Management — Organizes maintenance requests according to Low, Medium, and High priority levels.
- Ticket Progress Tracking — Monitors maintenance requests through Pending, In Progress, and Resolved statuses.
- Ticket History — Maintains a record of previously submitted maintenance requests.
- Admin Dashboard — Provides administrators with a centralized interface for monitoring and managing maintenance tickets.

## Tech Stack

| Technology | Classification | Description |
| --- | --- | --- |
| React | Frontend Library | Builds interactive and responsive user interfaces. |
| TypeScript | Programming Language | Provides static typing to improve code reliability and maintainability. |
| Node.js | Runtime Environment | Executes JavaScript for server-side application operations. |
| Express.js | Backend Framework | Handles API endpoints, HTTP requests, and server-side logic. |
| MySQL | Database Management System | Stores and manages user information, maintenance tickets, and system records. |
| MySQL Workbench | Database Administration Tool | Supports database design, SQL development, and database administration. |

## System Architecture

RepairSense follows a three-tier client-server architecture.

### Presentation Layer

Utilizes React and TypeScript to deliver the user interface and handle user interactions.

### Application Layer

Utilizes Node.js and Express.js to process requests, execute business logic, and facilitate communication between the frontend and database.

### Data Layer

Utilizes MySQL to manage persistent system data, with MySQL Workbench supporting database development and administration.

## Getting Started

Use Node.js 22.12 or newer with npm and MySQL Community Server 8.0.46 for the course setup. MySQL Workbench is useful for running the SQL below. Start each terminal in the RepairSense repository root.

### 1. Install dependencies

```sh
npm --prefix backend ci
npm --prefix frontend ci
```

### 2. Prepare a local database

> **Warning:** [database/repairsense.sql](database/repairsense.sql) drops and recreates tables. Run it only on a fresh local setup. If you already have tickets or accounts, skip the import and check the existing records first.

Open the SQL file in Workbench and execute it against your local server. It creates the `repairsense` database and tables. Each teammate using `localhost` has a separate database. Pulling code from GitHub does not copy accounts, tickets, or local uploads.

Check the two lookup tables before adding data.

```sql
USE repairsense;
SELECT category_id, category_name FROM category;
SELECT priority_id, priority_lvl FROM priority;
```

For a fresh database with **both tables empty**, run the following once. If only one table is empty, run only its corresponding insert. Keep the priority IDs aligned with the request form.

```sql
USE repairsense;
INSERT INTO category (category_id, category_name) VALUES
  (1, 'Plumbing'), (2, 'Electrical'), (3, 'IT / Network'), (4, 'Other');

INSERT INTO priority (priority_id, priority_lvl) VALUES
  (1, 'Low'), (2, 'Medium'), (3, 'High');
```

### 3. Configure the backend

Create `backend/.env` using [the example file](backend/.env.example) as a reference. Replace the placeholder values with your own local settings. Keep credentials and session secrets out of Git.

```dotenv
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_user
DB_PASSWORD="your_mysql_password"
DB_NAME=repairsense
SESSION_SECRET=replace_with_a_long_random_secret
```

### 4. Start both services

Run the backend in the first terminal.

```sh
npm --prefix backend run dev
```

Run the frontend in a second terminal and keep both open.

```sh
npm --prefix frontend run dev
```

Open the local URL printed by Vite, usually [localhost:5173](http://localhost:5173). The development proxy forwards `/api` and `/uploads` to port 3001. Leave `VITE_API_URL` unset for this setup.

### 5. Verify the setup

1. Open [the database health check](http://localhost:3001/api/health/db) and look for `MySQL database connected`.
2. Open [the categories endpoint](http://localhost:3001/api/categories) and confirm all four categories appear.
3. Register a local test account, sign in, and submit a request. Refresh the dashboard to confirm the ticket persists and check its initial entry in Ticket History.

To check TypeScript and build the frontend for production, run `npm --prefix frontend run build`.

## Photo Assistance

In **New Request**, attach a JPG, PNG, or WebP image up to 5 MB. The form offers two optional actions.

| Action | What happens |
| --- | --- |
| **Suggest a category** | TensorFlow.js runs the Teachable Machine classifier in the browser. Review the top prediction and confidence score, then select **Use it** to apply it. |
| **Fill with AI** | Confirm the action and optionally describe what you noticed. The form uses the selected or predicted category and a local template to draft blank fields. Choosing another photo enables autofill again. |

The model recognizes **Electrical**, **Plumbing**, **IT/Network**, and **Others**. The app also accepts the database names `IT / Network` and `Other`. A high score can still be wrong. The classifier cannot diagnose a specific fault or assess urgency. Review the title, description, category, and priority before saving.

Classification runs locally without an external API key. Saving the ticket uploads the photo to the backend. MySQL stores the photo filename and links it to the ticket.

### Updating the classifier

Export a TensorFlow.js image model from Teachable Machine. Replace `model.json`, `metadata.json`, and `weights.bin` together in [frontend/public/model](frontend/public/model/). Keep the four labels above and the 224 × 224 RGB input expected by [the classifier](frontend/src/ai/classifier.ts). Reload the page and test each category with photos excluded from training.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| Login shows `Failed to fetch` or Vite reports `ECONNREFUSED` | Check the backend terminal and open the database health check on port 3001. |
| The health check reports a database failure | Verify MySQL is running and the credentials in `backend/.env` match your local server. Restart the backend after changes. |
| The form shows **No categories available** | Check the categories endpoint. If it returns an empty array, review the lookup table setup above. |
| Photo classification fails | Check that all three model files are present and that `/model/metadata.json` returns JSON from the frontend URL. |
| Saving a photo returns `EPERM` | Check that the account running the backend can write to `backend/uploads`. |

## Development Team

| No. | Developer |
| --- | --- |
| 01 | Formentera, Jet Aime |
| 02 | Malmisa, Jonalyn |
| 03 | Ortizano, Mariane |
| 04 | Penas, Jelyn |
| 05 | Oliverio, Wilson |
| 06 | Oliverio, Thomas Mark |

## Project Status

Under Development

The system is currently undergoing development, integration, and functional testing to ensure reliability, usability, and operational efficiency.

---

RepairSense — A centralized digital solution for efficient campus maintenance management.
