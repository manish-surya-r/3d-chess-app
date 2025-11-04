# Gemini 3D Chess

An interactive 3D chess application built with React and Three.js, powered by the Gemini API. This project features a futuristic and elegant design, smooth animations, and multiple gameplay modes including Player vs. Player and Player vs. a multi-level AI.

![Gemini Chess Screenshot](https://storage.googleapis.com/gemini-studio-project-images/chess_screenshot_1.png)
_The main menu screen where the user can select a game mode._

![Gemini Chess Gameplay](https://storage.googleapis.com/gemini-studio-project-images/chess_screenshot_2.png)
_In-game view of a match in progress, showcasing the 3D pieces, timers, and captured pieces graveyard._

## ✨ Features

-   **Multiple Game Modes:**
    -   **You vs. Computer:** Play against an AI with three difficulty levels (Easy, Medium, Hard).
    -   **You vs. Your Friend:** Local multiplayer mode on the same device.
-   **Interactive 3D Board:** A visually stunning chessboard rendered with React Three Fiber.
-   **Elegant Chess Pieces:** Custom-modeled 3D chess pieces for clear identification.
-   **Game Mechanics:**
    -   Click-to-move interaction.
    -   Highlighting for selected pieces and valid moves.
    -   Full implementation of standard chess rules.
-   **Time Controls:** Optional time limits (15, 30, 45, 60 minutes) for competitive play.
-   **Captured Pieces Display:** A "graveyard" on the sides of the board displays all captured pieces.
-   **Visual Feedback:** The King piece glows when in check.
-   **Undo Functionality:** Revert the last move.

## 🚀 How to Run Locally

Because this project uses modern JavaScript modules (`type="module"`), it must be served by a local web server.

### Prerequisites

-   A modern web browser (Chrome, Firefox, Safari).
-   Python 3 or Node.js installed on your system.

### Option 1: Using Python (Built-in on macOS/Linux)

1.  **Open your terminal.**
2.  **Navigate to the project directory:**
    ```bash
    cd path/to/your/project-folder
    ```
3.  **Start the server:**
    ```bash
    python3 -m http.server
    ```
4.  Open your browser and go to `http://localhost:8000`.

### Option 2: Using Node.js

1.  **Open your terminal.**
2.  **Navigate to the project directory.**
3.  **Run the local server using `npx`:**
    ```bash
    npx http-server
    ```
4.  Open your browser and go to the URL provided in the terminal (usually `http://127.0.0.1:8080`).

## 🛠️ Technologies Used

-   **Frontend:** [React](https://react.dev/)
-   **3D Rendering:** [Three.js](https://threejs.org/) & [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
-   **Animation:** [React Spring](https://www.react-spring.dev/)
-   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
