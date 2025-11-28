# CSV to JSON Converter API (Express + PostgreSQL)

    This project reads a CSV file, converts each row into a JSON object (including nested fields), and stores the data into a PostgreSQL database. It also prints an age-group distribution report after the import completes.

    The main goal of this assignment is to understand how to manually parse CSV files, work with nested JSON structures, and perform batch inserts into PostgreSQL.

## 🛠 Features

    Reads CSV from a configurable file path (.env)
    Custom CSV parsing (no CSV libraries used)
    Handles nested fields like name.firstName, address.line1, etc.
    Stores address data in address JSONB column
    Stores all extra fields inside additional_info JSONB
    batch inserts for better performance
    Prints a readable age-group distribution report

## 📂 Project Folder Structure
        csv-to-json-converter/
        ├── src/
        │   ├── index.js
        │   ├── config.js
        │   ├── parser.js
        │   ├── db.js
        │   ├── report.js
        │   └── utils.js
        ├── data/
        │   └── input.csv
        ├── .env
        ├── .gitignore
        └── README.md

## ⚙️ Tech Stack

        Node.js
        Express.js
        PostgreSQL
        dotenv
        pg (PostgreSQL client)

## 📦 Setup Instructions
        1. Install Dependencies
        npm install

        2. Create a .env File
        Create a .env file in the root folder:
        CSV_PATH=./data/input.csv
        PG_HOST=localhost
        PG_PORT=5432
        PG_USER=your_user
        PG_PASSWORD=your_password
        PG_DATABASE=your_database
        BATCH_SIZE=1000

        Make sure PostgreSQL is installed and running.

## 🗄️ Database Setup

        Run this SQL command to create the required table:

        CREATE TABLE public.users (
        id serial PRIMARY KEY,
        "name" varchar NOT NULL,
        age int NOT NULL,
        address jsonb,
        additional_info jsonb
        );

## ▶️ How to Run the Project
    Run the application with:
    node src/index.js


## 📘 Why I Did Manual CSV Parsing
    The assignment required avoiding CSV parsing libraries.
    So I implemented:
    Handling of commas inside quotes
    Escaped quotes
    Newlines inside quoted fields
    Dot-notation nested field parsing
    Streaming approach (handles large files like 50k+ rows)
    This helped me learn how CSV files actually work under the hood.
