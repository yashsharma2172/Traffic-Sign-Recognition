from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os
import cv2
import numpy as np
import json
from datetime import datetime
import base64
from ultralytics import YOLO  # YOLOv8

app = Flask(__name__)
CORS(app)

model = None

# Directory to store processed images
GALLERY_DIR = os.path.join(os.path.dirname(__file__), 'gallery')
os.makedirs(GALLERY_DIR, exist_ok=True)

def load_model():
    """Load the YOLOv8 model."""
    global model
    try:
        model_path = os.path.join(os.path.dirname(__file__), 'best.pt')
        model = YOLO(model_path)
        return True
    except Exception as e:
        print(f"Error loading YOLOv8 model: {e}")
        return False

def save_to_gallery(img_bytes, predictions):
    """Save processed image to gallery with metadata."""
    try:
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        img_filename = f'processed_{timestamp}.jpg'
        metadata_filename = f'processed_{timestamp}.json'

        img_path = os.path.join(GALLERY_DIR, img_filename)
        with open(img_path, 'wb') as f:
            f.write(img_bytes)

        metadata = {
            'timestamp': timestamp,
            'predictions': predictions,
            'image_path': img_filename
        }
        metadata_path = os.path.join(GALLERY_DIR, metadata_filename)
        with open(metadata_path, 'w') as f:
            json.dump(metadata, f)

        return img_filename
    except Exception as e:
        print(f"Error saving to gallery: {e}")
        return None

def process_image(image_data, draw_boxes=True):
    """Process image with YOLOv8."""
    try:
        if isinstance(image_data, bytes):
            nparr = np.frombuffer(image_data, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        else:
            img = image_data

        results = model(img)[0]
        names = model.names
        result_data = results.boxes.data.cpu().numpy()

        predictions = []
        for box in result_data:
            x1, y1, x2, y2, conf, cls_id = box
            predictions.append({
                'label': names[int(cls_id)],
                'confidence': float(conf),
                'bbox': [float(x1), float(y1), float(x2), float(y2)]
            })

        if draw_boxes:
            for pred in predictions:
                x1, y1, x2, y2 = map(int, pred['bbox'])
                label = f"{pred['label']} {pred['confidence']:.2f}"
                cv2.rectangle(img, (x1, y1), (x2, y2), (0, 255, 0), 2)
                cv2.putText(img, label, (x1, y1 - 10),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)

        _, buffer = cv2.imencode('.jpg', img)
        return predictions, buffer.tobytes()

    except Exception as e:
        print(f"Error processing image: {e}")
        return None, None

@app.route('/predict', methods=['POST'])
def predict():
    if model is None:
        if not load_model():
            return jsonify({'error': 'Failed to load model', 'predictions': []}), 500

    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided', 'predictions': []}), 400

        file = request.files['image']
        img_bytes = file.read()
        predictions, processed_img_bytes = process_image(img_bytes)

        if predictions is None:
            return jsonify({'error': 'Failed to process image', 'predictions': []}), 500

        img_filename = save_to_gallery(processed_img_bytes, predictions)
        return jsonify({
            'predictions': predictions,
            'image_path': img_filename
        })

    except Exception as e:
        print(f"Prediction error: {e}")
        return jsonify({'error': str(e), 'predictions': []}), 500

@app.route('/process-video', methods=['POST'])
def process_video():
    if model is None:
        if not load_model():
            return jsonify({'error': 'Failed to load model'}), 500

    try:
        if 'video' not in request.files:
            return jsonify({'error': 'No video file provided'}), 400

        file = request.files['video']
        video_bytes = file.read()

        # Write the video bytes to a temporary file
        temp_video_path = os.path.join(GALLERY_DIR, 'temp_video.mp4')
        with open(temp_video_path, 'wb') as f:
            f.write(video_bytes)

        # Open the video and process it frame by frame
        cap = cv2.VideoCapture(temp_video_path)
        if not cap.isOpened():
            return jsonify({'error': 'Failed to open video'}), 500

        processed_frames = []
        predictions = []

        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break

            # Process the frame using YOLO
            frame_predictions, processed_frame_bytes = process_image(frame, draw_boxes=True)

            if frame_predictions:
                predictions.extend(frame_predictions)
                processed_frames.append(processed_frame_bytes)

        cap.release()

        # Convert frames to base64 for the response
        frame_base64 = [base64.b64encode(frame).decode('utf-8') for frame in processed_frames]

        return jsonify({
            'predictions': predictions,
            'processed_frames': frame_base64
        })

    except Exception as e:
        print(f"Video processing error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/gallery', methods=['GET'])
def get_gallery():
    try:
        gallery_items = []
        for filename in os.listdir(GALLERY_DIR):
            if filename.endswith('.json'):
                with open(os.path.join(GALLERY_DIR, filename), 'r') as f:
                    metadata = json.load(f)
                    gallery_items.append(metadata)

        gallery_items.sort(key=lambda x: x['timestamp'], reverse=True)
        return jsonify({'items': gallery_items})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/gallery/<path:filename>')
def get_gallery_image(filename):
    try:
        return send_file(os.path.join(GALLERY_DIR, filename), mimetype='image/jpeg')
    except Exception as e:
        return jsonify({'error': str(e)}), 404

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'model_loaded': model is not None})

if __name__ == '__main__':
    load_model()
    app.run(debug=True, host='0.0.0.0', port=5000)
