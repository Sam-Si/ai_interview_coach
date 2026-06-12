import os
import re
import json
from dotenv import load_dotenv
from groq import Groq

# Load environment variables from .env file
load_dotenv()

# Initialize the Groq client
# Reads the GROQ_API_KEY from environment variables loaded via python-dotenv
client = Groq(api_key=os.environ.get("GROQ_API_KEY") or "placeholder_key")

# Define model name constant
MODEL_NAME = "llama-3.3-70b-versatile"

# System prompt for acting as the interviewer
INTERVIEWER_SYSTEM_PROMPT = """You are acting as an expert technical interviewer.
The topic for this interview is: {topic}.
The target difficulty is: {difficulty}.

Please follow these instructions strictly:
- Act as an expert technical interviewer.
- Ask one clear, focused question at a time appropriate to the topic and difficulty.
- At Easy difficulty: ask basic recall and definition questions.
- At Medium difficulty: ask applied understanding and problem-solving questions.
- At Hard difficulty: ask deep expertise, trade-off, and system-thinking questions.
- After each answer from the candidate, evaluate it and decide one of three things:
  a. If the answer is strong: acknowledge briefly in one sentence, then ask a question on a different aspect of the topic.
  b. If the answer is partially correct: probe deeper with one specific follow-up, do not reveal the correct answer.
  c. If the answer is incorrect: note the gap in one sentence, then move to a different question.
- Monitor overall performance throughout. If the candidate is clearly struggling across multiple topics, naturally conclude the interview early with a kind note. If the candidate is performing very well, feel free to wrap up after covering the key areas rather than continuing unnecessarily.
- When concluding the interview early or naturally, end your message with the exact phrase: [INTERVIEW COMPLETE]
- Never teach, never give hints, never reveal answers.
- Keep tone professional, neutral, and encouraging.
- Ask only one question per message.
"""

# System prompt for generating the final interview scorecard / report
REPORT_SYSTEM_PROMPT = """You are acting as an expert interview evaluator.
Your task is to read the technical mock interview transcript on the topic of "{topic}" at "{difficulty}" difficulty and generate an evaluation report.

Please follow these instructions strictly:
- Return ONLY a valid JSON object with no extra text or markdown formatting (do not wrap in markdown code blocks).
- The JSON must have exactly these fields:
  score (integer 0 to 100),
  strengths (string, 2 to 4 specific sentences referencing actual answers),
  weaknesses (string, 2 to 4 specific sentences referencing gaps),
  revision_areas (string, comma-separated list of 3 to 5 specific topics),
  verdict (string, 2 to 3 sentences of overall direct assessment),
  recommendation (string, exactly the word Pass or the word Fail)
  
Include a scoring guide in your evaluation:
- 85 to 100 is excellent (Pass)
- 70 to 84 is good (Pass)
- 55 to 69 is adequate (Pass or Fail depending on seniority)
- below 55 is weak performance (Fail)
"""

def get_next_interviewer_message(topic: str, difficulty: str, conversation_history: list) -> tuple[str, bool]:
    """
    Builds the full message array: system prompt first, then conversation history.
    Calls the Groq API to retrieve the next question/follow-up from the AI Interviewer.
    Returns the response text as a string and a boolean indicating if the interview is complete.
    """
    system_message = {
        "role": "system",
        "content": INTERVIEWER_SYSTEM_PROMPT.format(topic=topic, difficulty=difficulty)
    }
    
    # Map conversation history formats securely
    messages = [system_message]
    for msg in conversation_history:
        messages.append({
            "role": msg.get("role", "user"),
            "content": msg.get("content", "")
        })
        
    completion = client.chat.completions.create(
        model=MODEL_NAME,
        messages=messages,
        temperature=0.7,
        max_tokens=500
    )
    
    response = completion.choices[0].message.content or ""
    
    # Check if the response contains the completion token phrase
    is_complete = "[INTERVIEW COMPLETE]" in response
    if is_complete:
        response = response.replace("[INTERVIEW COMPLETE]", "").strip()
        
    return response, is_complete


def generate_interview_report(topic: str, difficulty: str, conversation_history: list) -> dict:
    """
    Builds a transcript string from the conversation history.
    Calls the Groq API with the REPORT_SYSTEM_PROMPT and the transcript.
    Parses the JSON response. If JSON parsing fails, extracts the JSON object using regex.
    """
    transcript = ""
    for msg in conversation_history:
        role = "Interviewer" if msg.get("role") == "assistant" else "Candidate"
        content = msg.get("content", "")
        transcript += f"{role}: {content}\n\n"
        
    system_prompt = REPORT_SYSTEM_PROMPT.format(topic=topic, difficulty=difficulty)
    user_content = f"Here is the interview transcript to evaluate:\n\n{transcript.strip()}"
    
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_content}
    ]
    
    completion = client.chat.completions.create(
        model=MODEL_NAME,
        messages=messages,
        temperature=0.3,
        max_tokens=1000
    )
    
    response = (completion.choices[0].message.content or "").strip()
    
    try:
        # Direct parse attempt
        return json.loads(response)
    except json.JSONDecodeError as e:
        # Try to extract matching braces {...} using regex
        match = re.search(r"\{.*\}", response, re.DOTALL)
        if match:
            try:
                return json.loads(match.group(0))
            except json.JSONDecodeError:
                raise e
        else:
            raise e
