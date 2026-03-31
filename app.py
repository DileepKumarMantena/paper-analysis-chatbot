from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import openai
import os
from PIL import Image
import io
import base64
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# Configure OpenAI
openai.api_key = os.getenv('OPENAI_API_KEY')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/analyze-paper', methods=['POST'])
def analyze_paper():
    try:
        # Get the image from the request
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': 'No image selected'}), 400
        
        # Read and process the image
        image_bytes = file.read()
        image = Image.open(io.BytesIO(image_bytes))
        
        # Convert image to base64 for OpenAI Vision API
        buffered = io.BytesIO()
        image.save(buffered, format="PNG")
        image_base64 = base64.b64encode(buffered.getvalue()).decode('utf-8')
        
        # Analyze the paper using OpenAI Vision
        vision_response = openai.chat.completions.create(
            model="gpt-4-vision-preview",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": """Analyze this research paper image and extract the following information:
1. Paper title
2. Authors
3. Abstract/Key points
4. Main contributions
5. Methodology overview
6. Key results/findings

Please provide a detailed analysis of what makes this paper significant and its potential impact in its field."""
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/png;base64,{image_base64}"
                            }
                        }
                    ]
                }
            ],
            max_tokens=1000
        )
        
        paper_analysis = vision_response.choices[0].message.content
        
        # Get comparative analysis
        comparison_response = openai.chat.completions.create(
            model="gpt-4",
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert academic reviewer who can analyze research papers and compare them to others in the field. Provide insights about what makes a paper stand out and its significance."
                },
                {
                    "role": "user",
                    "content": f"""Based on this paper analysis:

{paper_analysis}

Please explain:
1. What makes this paper exceptional compared to others in its field?
2. What are its unique contributions?
3. How does it advance the state of the art?
4. What practical applications or implications does it have?
5. Why would researchers cite this paper?

Respond in a conversational, engaging way that would be suitable for a chatbot interface."""
                }
            ],
            max_tokens=800
        )
        
        comparative_analysis = comparison_response.choices[0].message.content
        
        return jsonify({
            'paper_analysis': paper_analysis,
            'comparative_analysis': comparative_analysis,
            'status': 'success'
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        user_message = data.get('message', '')
        paper_context = data.get('paper_context', '')
        
        response = openai.chat.completions.create(
            model="gpt-4",
            messages=[
                {
                    "role": "system",
                    "content": f"""You are an expert research assistant helping users understand a research paper. 
                    The paper context is:
                    {paper_context}
                    
                    Answer questions about this paper, compare it to other research, and explain its significance in an engaging, conversational way."""
                },
                {
                    "role": "user",
                    "content": user_message
                }
            ],
            max_tokens=600
        )
        
        bot_response = response.choices[0].message.content
        
        return jsonify({
            'response': bot_response,
            'status': 'success'
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
