from fastapi import APIRouter
import requests

router = APIRouter()

@router.post("/generate-avatar-video")
def generate_avatar(text: str):
    url = "https://api.d-id.com/talks"

    headers = {
        "Authorization": "Basic YOUR_API_KEY",
        "Content-Type": "application/json"
    }

    data = {
        "script": {
            "type": "text",
            "input": text
        },
        "source_url": "https://your-avatar-image.jpg"
    }

    res = requests.post(url, json=data, headers=headers)
    return res.json()