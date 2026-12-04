# Grocery Store Web Application

## Description
The Grocery Store Web Application is a Flask-based e-commerce platform designed for both users and administrators to interact with a product catalog, manage categories, and make purchases. This application features user authentication, shopping cart functionality, product and category management, and data visualizations for insights into product inventory and sales trends this application also uses Celery for task scheduling and background task processing.

## Features

- RESTful API
- Excel integration
- User authentication and authorization with Flask-Security
- Caching
- Background tasks with Celery
- Scheduled tasks with Celery and Crontab
- User Authentication: Supports user, manager and admin roles with login, registration and profile management.
- Product and Category Management: Admins can perform CRUD operations for products and categories.
- Shopping Cart: Users can add products to their cart, adjust quantities and place orders.
- Search Functionality: Allows users to search for products and categories.
- Responsive Design: Utilizes Bootstrap for a mobile-friendly user interface.

## Setup

### Install dependencies

From the project directory:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt "Flask-Caching==2.1.0"
```

### Start Redis

On macOS, install Redis with Homebrew if needed, then start it:

```bash
brew install redis  # skip if already installed
brew services start redis
redis-cli ping      # should print PONG
```

### Run the web app

In one terminal, from the project directory with `.venv` activated:

```bash
python app.py
```

Open <http://127.0.0.1:5000>.

### Run background jobs

In a second terminal, activate `.venv` and start the Celery worker. It handles jobs such as CSV exports:

```bash
celery -A app:celery_app worker --loglevel=INFO
```

To enable scheduled reminders and reports, start Beat in a third terminal:

```bash
celery -A app:celery_app beat --loglevel=INFO
```

Beat requires the worker. Email jobs also require an SMTP server at `localhost:1025`. Stop foreground processes with Ctrl+C.

### Database

The app uses `instance/grocery.sqlite3`; `python app.py` creates missing tables. Run `python initial_data.py` only if you want to add the sample seed records.
