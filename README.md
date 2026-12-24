# ReactFlix 🎬

A modern React-based movie discovery application that allows users to search for movies, view trending content and explore detailed movie information using The Movie Database (TMDB) API.

![ReactFlix](https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExNjhiNzJyanhtdW9qejZuOW04dG5janYydXBod3QwdmF4N3B2YmltayZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/oe1kFNiUhLcSA/giphy.gif)

## ✨ Features

- **Movie Search**: Real-time search functionality with debounced input for optimal performance
- **Trending Movies**: Displays the most searched movies based on user interactions
- **Movie Details**: Shows movie ratings, release year, language and poster images
- **Responsive Design**: Modern UI built with Tailwind CSS
- **Search Analytics**: Tracks search terms and popular movies using Appwrite backend
- **Error Handling**: Graceful error handling with user-friendly messages
- **Loading States**: Smooth loading indicators for better user experience

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite 8
- **Styling**: Tailwind CSS 4
- **State Management**: React Hooks (useState, useEffect)
- **API Integration**: The Movie Database (TMDB) API
- **Backend**: Appwrite, web SDK 30 (for search analytics and trending data)
- **Utilities**: react-use (for debounced search)
- **Linting**: ESLint 10

## 📋 Prerequisites

Before running this project, make sure you have:

- Node.js (20.19 or higher in version 20, 22.13 or higher in version 22, or version 24 and up)
- npm or yarn
- A TMDB API Read Access Token
- An Appwrite account and project setup

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/NigelMarshal/ReactFlix.git
cd ReactFlix
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment Setup

Copy `.env.example` to `.env` (git ignores that file) and put your own values in it:

```bash
cp .env.example .env
```

Do not publish this app as it is: the TMDB token is readable in the built page, and everyone can write to the Appwrite table. Both need a small server function first.

#### Getting TMDB API Key:

1. Visit [The Movie Database](https://www.themoviedb.org/)
2. Create an account and log in
3. Go to Settings → API
4. Request an API key (choose "Developer" option)
5. Copy the "API Read Access Token", not the shorter "API Key": the app sends it as a Bearer token

#### Setting up Appwrite:

1. Create an account at [Appwrite Cloud](https://cloud.appwrite.io/)
2. Create a new project
3. Add a platform to the project: a Web app with the hostname `localhost`. Without it Appwrite refuses the calls of the app, and "Trending" stays empty
4. Create a database and a table for storing search analytics
5. Give the table these columns: `searchTerm` (string), `count` (integer), `movie_id` (integer), `title` (string) and `poster_url` (string, not required). A table without the `title` column refuses new searches
6. Give the role "Any" the create, read and update permissions on the table: the app has no sign-in
7. Copy your project ID, database ID and table ID

### 4. Run the development server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 📁 Project Structure

```
ReactFlix/
├── public/
│   ├── hero-bg.png
│   ├── hero.png
│   ├── logo.png
│   ├── no-movie.png
│   ├── search.svg
│   └── star.svg
├── src/
│   ├── components/
│   │   ├── MovieCard.jsx    # Individual movie display component
│   │   └── Search.jsx       # Search input component
│   ├── assets/
│   │   └── react.svg
│   ├── App.jsx              # Main application component
│   ├── App.css              # Application styles
│   ├── appwrite.js          # Appwrite configuration and functions
│   ├── index.css            # Global styles
│   └── main.jsx             # Application entry point
├── eslint.config.js
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🎯 Key Components

### App.jsx

The main application component that handles:

- Movie fetching from TMDB API
- Search functionality with debouncing
- State management for movies, loading and errors
- Integration with Appwrite for analytics

### MovieCard.jsx

Displays individual movie information including:

- Movie poster
- Title
- Rating
- Release year
- Original language

### Search.jsx

Handles user input for movie searches with real-time functionality.

### appwrite.js

Contains functions for:

- Updating search counts
- Fetching trending movies
- Database interactions

## 🔧 Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build the project for production
- `npm run preview` - Preview the production build
- `npm run lint` - Run ESLint for code linting

## 🌟 Features in Detail

### Search Functionality

- Debounced search with 300ms delay to reduce API calls
- Real-time results as you type
- Search term analytics stored in Appwrite

### Trending Section

- Displays top 5 most searched movies
- Based on user search patterns
- Updates dynamically based on search activity

### Movie Display

- High-quality poster images from TMDB
- Fallback image for movies without posters
- Movie ratings with star icons
- Release year and language information
