import os
from openai import OpenAI

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def generate_followup(answer: str):
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are an HR interviewer."},
                {"role": "user", "content": f"Candidate said: {answer}. Ask a follow-up question."}
            ]
        )
        return response.choices[0].message.content

    except Exception as e:
        print("OpenAI error:", e)
        return "Can you explain that in more detail?"