"""
Computer Vision Service - MediaPipe-based face and pose analysis.
Tracks eye contact, head movement, posture, smile, and nervous gestures.
"""

import math
from typing import Optional

# MediaPipe imports are optional - graceful degradation if not available
try:
    import mediapipe as mp
    import cv2
    import numpy as np

    mp_face_mesh = mp.solutions.face_mesh
    mp_pose = mp.solutions.pose
    MEDIAPIPE_AVAILABLE = True
except (ImportError, AttributeError):
    MEDIAPIPE_AVAILABLE = False
    print("⚠️  MediaPipe/OpenCV not available. Vision analysis will use simulated data.")


def analyze_video_frames(frame_data: Optional[list] = None) -> dict:
    """
    Analyze video frames for confidence metrics.

    When MediaPipe is available, performs real analysis.
    Otherwise returns simulated metrics for development/testing.

    Args:
        frame_data: List of base64-encoded frame images or frame paths.

    Returns:
        Vision analysis metrics dictionary.
    """
    if not MEDIAPIPE_AVAILABLE or not frame_data:
        return _simulated_analysis()

    return _real_analysis(frame_data)


def _real_analysis(frame_data: list) -> dict:
    """Perform real MediaPipe analysis on video frames."""
    eye_contacts = []
    head_movements = []
    posture_scores = []
    smile_detections = []
    gesture_counts = 0
    frame_analysis = []

    with mp_face_mesh.FaceMesh(
        max_num_faces=1,
        refine_landmarks=True,
        min_detection_confidence=0.5,
        min_tracking_confidence=0.5,
    ) as face_mesh, mp_pose.Pose(
        min_detection_confidence=0.5,
        min_tracking_confidence=0.5,
    ) as pose:
        for i, frame_bytes in enumerate(frame_data):
            try:
                # Decode frame
                if isinstance(frame_bytes, str):
                    import base64
                    frame_bytes = base64.b64decode(frame_bytes)

                nparr = np.frombuffer(frame_bytes, np.uint8)
                frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

                if frame is None:
                    continue

                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

                # Face mesh analysis
                face_results = face_mesh.process(rgb_frame)
                if face_results.multi_face_landmarks:
                    landmarks = face_results.multi_face_landmarks[0]

                    # Eye contact detection
                    eye_contact = _detect_eye_contact(landmarks, frame.shape)
                    eye_contacts.append(eye_contact)

                    # Head movement
                    head_move = _detect_head_movement(landmarks)
                    head_movements.append(head_move)

                    # Smile detection
                    smile = _detect_smile(landmarks)
                    smile_detections.append(smile)

                # Pose analysis
                pose_results = pose.process(rgb_frame)
                if pose_results.pose_landmarks:
                    posture = _analyze_posture(pose_results.pose_landmarks)
                    posture_scores.append(posture)

                    # Nervous gesture detection
                    if _detect_nervous_gesture(pose_results.pose_landmarks):
                        gesture_counts += 1

                frame_analysis.append({
                    "frame": i,
                    "eye_contact": eye_contacts[-1] if eye_contacts else 0,
                    "posture": posture_scores[-1] if posture_scores else 0,
                })

            except Exception as e:
                print(f"Frame {i} analysis error: {e}")
                continue

    # Aggregate metrics
    total_frames = max(len(frame_data), 1)

    return {
        "eye_contact_percentage": round(
            (sum(eye_contacts) / max(len(eye_contacts), 1)) * 100, 1
        ),
        "head_movement_score": round(
            100 - (sum(head_movements) / max(len(head_movements), 1)) * 100, 1
        ),
        "posture_stability_score": round(
            (sum(posture_scores) / max(len(posture_scores), 1)) * 100, 1
        ),
        "smile_frequency": round(
            (sum(smile_detections) / max(len(smile_detections), 1)) * 100, 1
        ),
        "nervous_gesture_count": gesture_counts,
        "overall_confidence": _compute_confidence(
            eye_contacts, head_movements, posture_scores, smile_detections, gesture_counts
        ),
        "frame_analysis": frame_analysis[:50],  # Limit stored frames
    }


def _detect_eye_contact(landmarks, frame_shape: tuple) -> float:
    """Detect if candidate is looking at camera (eye contact)."""
    # Use iris landmarks (468-477 in refined model)
    try:
        left_iris = landmarks.landmark[468]
        right_iris = landmarks.landmark[473]

        # If iris is centered in eye region, likely looking at camera
        left_center = abs(left_iris.x - 0.5) < 0.15 and abs(left_iris.y - 0.5) < 0.15
        right_center = abs(right_iris.x - 0.5) < 0.15 and abs(right_iris.y - 0.5) < 0.15

        return 1.0 if (left_center or right_center) else 0.0
    except (IndexError, AttributeError):
        return 0.5


def _detect_head_movement(landmarks) -> float:
    """Detect head movement/stability."""
    try:
        nose = landmarks.landmark[1]
        # Movement from center indicates head turn
        deviation = math.sqrt((nose.x - 0.5) ** 2 + (nose.y - 0.5) ** 2)
        return min(deviation, 1.0)
    except (IndexError, AttributeError):
        return 0.3


def _detect_smile(landmarks) -> float:
    """Detect smile from mouth landmarks."""
    try:
        # Mouth corner landmarks
        left_mouth = landmarks.landmark[61]
        right_mouth = landmarks.landmark[291]
        upper_lip = landmarks.landmark[13]
        lower_lip = landmarks.landmark[14]

        # Width-to-height ratio indicates smile
        mouth_width = math.sqrt(
            (right_mouth.x - left_mouth.x) ** 2 +
            (right_mouth.y - left_mouth.y) ** 2
        )
        mouth_height = math.sqrt(
            (upper_lip.x - lower_lip.x) ** 2 +
            (upper_lip.y - lower_lip.y) ** 2
        )

        ratio = mouth_width / max(mouth_height, 0.001)
        return 1.0 if ratio > 3.0 else 0.0
    except (IndexError, AttributeError):
        return 0.0


def _analyze_posture(pose_landmarks) -> float:
    """Analyze posture stability from pose landmarks."""
    try:
        left_shoulder = pose_landmarks.landmark[11]
        right_shoulder = pose_landmarks.landmark[12]

        # Check if shoulders are level
        shoulder_diff = abs(left_shoulder.y - right_shoulder.y)
        # Lower difference = better posture
        return max(0, 1.0 - shoulder_diff * 5)
    except (IndexError, AttributeError):
        return 0.5


def _detect_nervous_gesture(pose_landmarks) -> bool:
    """Detect nervous gestures (hand near face, fidgeting)."""
    try:
        nose = pose_landmarks.landmark[0]
        left_wrist = pose_landmarks.landmark[15]
        right_wrist = pose_landmarks.landmark[16]

        # Hand near face
        left_dist = math.sqrt(
            (left_wrist.x - nose.x) ** 2 + (left_wrist.y - nose.y) ** 2
        )
        right_dist = math.sqrt(
            (right_wrist.x - nose.x) ** 2 + (right_wrist.y - nose.y) ** 2
        )

        return left_dist < 0.15 or right_dist < 0.15
    except (IndexError, AttributeError):
        return False


def _compute_confidence(
    eye_contacts: list,
    head_movements: list,
    posture_scores: list,
    smile_detections: list,
    gesture_count: int,
) -> float:
    """Compute overall confidence score from all vision metrics."""
    if not any([eye_contacts, head_movements, posture_scores]):
        return 50.0

    score = 0.0
    weights_sum = 0.0

    if eye_contacts:
        ec_avg = sum(eye_contacts) / len(eye_contacts)
        score += ec_avg * 30  # 30% weight
        weights_sum += 30

    if head_movements:
        hm_avg = 1.0 - (sum(head_movements) / len(head_movements))
        score += hm_avg * 25  # 25% weight
        weights_sum += 25

    if posture_scores:
        ps_avg = sum(posture_scores) / len(posture_scores)
        score += ps_avg * 25  # 25% weight
        weights_sum += 25

    if smile_detections:
        sm_avg = sum(smile_detections) / len(smile_detections)
        score += sm_avg * 10  # 10% weight
        weights_sum += 10

    # Penalize nervous gestures
    score -= gesture_count * 0.5
    score = (score / max(weights_sum, 1)) * 100

    return round(max(0, min(100, score)), 1)


def _simulated_analysis() -> dict:
    """Return simulated analysis for development/testing."""
    import random
    random.seed()

    return {
        "eye_contact_percentage": round(random.uniform(55, 90), 1),
        "head_movement_score": round(random.uniform(60, 85), 1),
        "posture_stability_score": round(random.uniform(65, 90), 1),
        "smile_frequency": round(random.uniform(10, 40), 1),
        "nervous_gesture_count": random.randint(0, 5),
        "overall_confidence": round(random.uniform(55, 85), 1),
        "frame_analysis": [],
    }
