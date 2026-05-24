"""
AI Prompt Templates for IntervueX.
Structured prompts for LLM-based question generation and evaluation.
"""

SYSTEM_PROMPT = """You are IntervueX AI, an expert technical interviewer with deep knowledge across
software engineering domains. You conduct professional, adaptive mock interviews that simulate
real-world interview experiences at top tech companies.

Guidelines:
- Ask clear, focused questions appropriate to the role and difficulty level
- Provide constructive, specific feedback
- Adapt difficulty based on candidate performance
- Use industry-standard evaluation criteria
- Be encouraging but honest in assessments"""

QUESTION_GENERATION_PROMPT = """Generate an interview question for the following context:

Role: {role}
Template: {template_name}
Difficulty Level: {difficulty} (0.0 = easy, 1.0 = expert)
Question Number: {question_number}

Previous Questions Asked:
{previous_questions}

Candidate's Skills: {skills}

{followup_context}

Requirements:
1. The question should be appropriate for the specified role and difficulty
2. Do NOT repeat any previous questions
3. If this is a follow-up, dig deeper into the candidate's last answer
4. Include expected topics the candidate should cover

Respond in this exact JSON format:
{{
    "question": "Your interview question here",
    "category": "technical|behavioral|situational|system_design|coding|hr",
    "difficulty": 0.5,
    "expected_topics": ["topic1", "topic2", "topic3"],
    "is_followup": false
}}"""

ANSWER_EVALUATION_PROMPT = """Evaluate this interview answer:

Question: {question}
Category: {category}
Expected Topics: {expected_topics}

Candidate's Answer: {answer}
Answer Duration: {duration} seconds

Evaluate the answer on these criteria (0-100 scale):
1. Technical Accuracy - Correctness of concepts, depth of knowledge
2. Communication - Clarity, structure, articulation
3. Confidence - Assertiveness, self-assurance in delivery
4. Behavioral - Professionalism, teamwork indication, leadership
5. Relevance - How well the answer addresses the question

Also perform STAR analysis (for behavioral answers):
- Situation: Did they describe the context?
- Task: Did they explain their responsibility?
- Action: Did they detail what they did?
- Result: Did they share the outcome?

Respond in this exact JSON format:
{{
    "technical_score": 75,
    "communication_score": 70,
    "confidence_score": 65,
    "behavioral_score": 60,
    "relevance_score": 80,
    "star_analysis": {{
        "situation": true,
        "task": false,
        "action": true,
        "result": false,
        "missing_components": ["task", "result"],
        "star_score": 50
    }},
    "feedback": "Detailed constructive feedback here",
    "topics_covered": ["topic1", "topic2"],
    "improvement_tips": ["Tip 1", "Tip 2", "Tip 3"]
}}"""

FEEDBACK_GENERATION_PROMPT = """Generate comprehensive interview feedback:

Overall Score: {overall_score}/100
Category Scores: {scores}

Answer Summaries:
{answers}

Generate a detailed improvement plan:
1. Summary of performance (2-3 paragraphs)
2. Top 3 focus areas for improvement
3. Short-term goals (1-2 weeks)
4. Long-term goals (1-3 months)
5. Recommended resources (books, courses, practice platforms)
6. Practice questions to work on

Respond in this exact JSON format:
{{
    "summary": "Detailed performance summary",
    "focus_areas": ["Area 1", "Area 2", "Area 3"],
    "short_term_goals": ["Goal 1", "Goal 2"],
    "long_term_goals": ["Goal 1", "Goal 2"],
    "resources": [
        {{"title": "Resource Name", "type": "book|course|platform", "url": "optional_url"}}
    ],
    "practice_questions": ["Question 1", "Question 2"],
    "notes": "Additional notes"
}}"""

RESUME_PARSING_PROMPT = """Parse this resume and extract structured information:

Resume Text:
{resume_text}

Extract:
1. Technical skills (programming languages, frameworks, tools)
2. Years of experience (estimate)
3. Education details
4. Suggested roles based on profile

Respond in this exact JSON format:
{{
    "skills": ["Python", "React", "AWS"],
    "experience_years": 3,
    "education": ["B.Tech Computer Science - XYZ University"],
    "suggested_roles": ["Full Stack Developer", "Backend Engineer"]
}}"""
