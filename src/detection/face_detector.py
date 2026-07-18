import cv2
import numpy as np
from mtcnn import MTCNN
from PIL import Image
import os

class FaceDetector:
    def __init__(self, target_size=(224, 224)):
        self.detector = MTCNN()
        self.target_size = target_size

    def detect_and_crop(self, image_path):
        img = cv2.imread(image_path)
        if img is None:
            return None
        img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        results = self.detector.detect_faces(img_rgb)
        if not results:
            return None

        face = max(results, key=lambda x: x['confidence'])
        x, y, w, h = face['box']
        x, y = max(0, x - 20), max(0, y - 20)
        w, h = w + 40, h + 40
        cropped = img_rgb[y:y+h, x:x+w]
        resized = cv2.resize(cropped, self.target_size)
        return resized

    def get_landmarks(self, image_path):
        img = cv2.imread(image_path)
        if img is None:
            return None
        img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        results = self.detector.detect_faces(img_rgb)
        if not results:
            return None
        face = max(results, key=lambda x: x['confidence'])
        return face['keypoints']

    def calculate_symmetry(self, landmarks):
        if landmarks is None:
            return 0.5
        left_eye = np.array(landmarks['left_eye'])
        right_eye = np.array(landmarks['right_eye'])
        mouth_left = np.array(landmarks['mouth_left'])
        mouth_right = np.array(landmarks['mouth_right'])
        center_x = (left_eye[0] + right_eye[0]) / 2
        eye_diff = abs((center_x - left_eye[0]) - (right_eye[0] - center_x))
        mouth_diff = abs((center_x - mouth_left[0]) - (mouth_right[0] - center_x))
        eye_width = abs(right_eye[0] - left_eye[0])
        symmetry_score = 1 - min((eye_diff + mouth_diff) / (eye_width + 1), 1.0)
        return round(symmetry_score, 3)

    def process_batch(self, image_dir, output_dir, limit=None):
        os.makedirs(output_dir, exist_ok=True)
        images = [f for f in os.listdir(image_dir) if f.endswith('.jpg')]
        if limit:
            images = images[:limit]
        processed, failed = 0, 0
        for i, img_file in enumerate(images):
            img_path = os.path.join(image_dir, img_file)
            face = self.detect_and_crop(img_path)
            if face is not None:
                out_path = os.path.join(output_dir, img_file)
                Image.fromarray(face).save(out_path)
                processed += 1
            else:
                failed += 1
            if (i + 1) % 100 == 0:
                print(f"Progress: {i+1}/{len(images)} | Processed: {processed} | Failed: {failed}")
        print(f"\nDone! Processed: {processed} | Failed: {failed}")
        return processed, failed