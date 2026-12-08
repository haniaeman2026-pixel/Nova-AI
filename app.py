import os

from flask import Flask, render_template, request, jsonify
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)


def generate_response(messages):

    client = Groq(
        api_key=os.environ.get("GROQ_API_KEY")
    )

    completion = client.chat.completions.create(
        model=os.environ.get("GROQ_MODEL"),
        messages=[
            {
                "role": "system",
                "content": "You are a helpful AI assistant."
            },
            *messages
        ]
    )

    return completion.choices[0].message.content


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():

    data = request.get_json(silent=True) or {}
    messages = data.get("messages")

    if not isinstance(messages, list) or not messages:
        return jsonify({"error": "Messages are required"}), 400

    if len(messages) > 20:
        return jsonify({"error": "Too many messages"}), 400

    for message in messages:
        if (
            not isinstance(message, dict)
            or message.get("role") not in ("user", "assistant")
            or not isinstance(message.get("content"), str)
            or not message["content"].strip()
        ):
            return jsonify({"error": "Invalid message"}), 400

    try:
        answer = generate_response(messages)

        return jsonify({
            "response": answer
        })

    except Exception:
        app.logger.exception("Groq API error")

        return jsonify({
            "error": "Unable to generate response"
        }), 502


if __name__ == "__main__":
    app.run(debug=True)