# Traffic Sign Recognition Application

This application provides a user-friendly interface for recognizing traffic signs from images and videos using a PyTorch model.

## Features

- Image upload and camera capture for sign recognition
- Video upload and streaming with real-time sign detection
- Results display with confidence scores and sign descriptions
- Gallery to view past recognition results
- Dark/light mode toggle

## Project Structure

```
├── src/
│   ├── components/           # Reusable UI components
│   ├── context/              # React context providers
│   ├── pages/                # Application pages
│   └── main.tsx              # App entry point
├── backend/
│   └── app.py                # Flask backend API
└── public/                   # Static assets
```

## Setup Instructions

### Frontend Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Start the development server:
   ```
   npm run dev
   ```

### Backend Setup

1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Install required Python packages:
   ```
   pip install flask flask-cors torch torchvision opencv-python pillow
   ```

3. Place your trained PyTorch model file (`best.pt`) in the backend directory

4. Start the Flask server:
   ```
   python app.py
   ```

## Integrating Your Model

To integrate your PyTorch model with this application:

1. Ensure your model is in PyTorch format (`.pt` file)
2. Place your model file (`best.pt`) in the `backend/` directory
3. If your model uses different classes than the default ones, update the `CLASSES` and `CLASS_DESCRIPTIONS` variables in `app.py`
4. If needed, adjust the preprocessing function in `app.py` to match your model's input requirements

## API Endpoints

- `POST /predict` - Accepts an image and returns traffic sign predictions
- `GET /health` - Checks if the API is running and if the model is loaded

## Technologies Used

- Frontend: React, TypeScript, Tailwind CSS
- Backend: Flask, PyTorch
- Image Processing: OpenCV, PIL