# Paper Analysis Chatbot

A sophisticated web application built with FastAPI and React that analyzes research papers from images and provides intelligent insights about what makes them exceptional compared to others in their field. The app features a modern chatbot interface for interactive discussions about the paper's significance.

## Tech Stack

- **Backend**: FastAPI with Python
- **Frontend**: React with Tailwind CSS
- **AI**: OpenAI GPT-4 Vision API
- **File Handling**: Pillow for image processing

## Features

- **Modern UI**: Clean, responsive React interface with Tailwind CSS
- **Drag & Drop Upload**: Intuitive file upload with react-dropzone
- **AI-Powered Analysis**: Uses OpenAI's Vision API to extract and analyze paper content
- **Comparative Insights**: Explains what makes the paper exceptional and its impact
- **Interactive Chatbot**: Real-time chat with paper context awareness
- **Type Safety**: Pydantic models for API validation

## Project Structure

```
windsurf-project/
├── main.py                 # FastAPI backend application
├── requirements.txt        # Python dependencies
├── .env                   # Environment variables
├── README.md              # Setup and usage guide
└── frontend/
    ├── package.json       # React dependencies
    ├── tailwind.config.js # Tailwind configuration
    ├── postcss.config.js  # PostCSS configuration
    ├── public/
    │   └── index.html     # HTML template
    └── src/
        ├── App.js         # Main React component
        ├── index.js       # React entry point
        └── index.css      # Tailwind styles
```

## Setup Instructions

### Prerequisites

- Python 3.7+
- Node.js 14+
- OpenAI API key

### Backend Setup

1. **Create virtual environment**:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables**:
   - Open the `.env` file
   - Replace `your_openai_api_key_here` with your actual OpenAI API key

4. **Start the FastAPI server**:
   ```bash
   python main.py
   ```
   
   The API will be available at `http://localhost:8000`
   - API docs: `http://localhost:8000/docs`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

3. **Start the React development server**:
   ```bash
   npm start
   ```
   
   The app will be available at `http://localhost:3000`

## Usage

1. **Upload a Paper Image**:
   - Drag and drop an image or click to browse
   - Supported formats: JPG, PNG, GIF
   - The image should show a research paper (title, abstract, content)

2. **Analyze the Paper**:
   - Click "Analyze Paper" after uploading
   - Wait for the AI to process and extract insights

3. **Chat with the Assistant**:
   - Ask questions about the paper's significance
   - Inquire about methodology and results
   - Discuss potential applications and impact

## Example Questions to Ask

- "What makes this paper's methodology unique?"
- "How does this advance the current state of the art?"
- "What are the practical applications of this research?"
- "Why would other researchers cite this paper?"
- "What are the limitations of this approach?"

## API Endpoints

### Backend (FastAPI)

- `GET /`: Health check endpoint
- `POST /analyze-paper`: Analyzes uploaded paper image
  - Request: `multipart/form-data` with file
  - Response: Paper analysis and comparative insights
- `POST /chat`: Handles chatbot conversations
  - Request: `{ "message": string, "paper_context": string }`
  - Response: `{ "response": string, "status": string }`

### Frontend Features

- **File Upload**: Drag-and-drop with preview
- **Real-time Chat**: Message history with bot/user distinction
- **Responsive Design**: Works on desktop and mobile
- **Loading States**: Visual feedback during analysis
- **Error Handling**: User-friendly error messages

## Development

### Running Both Servers

For development, you need both servers running:

1. Terminal 1 (Backend):
   ```bash
   source venv/bin/activate
   python main.py
   ```

2. Terminal 2 (Frontend):
   ```bash
   cd frontend
   npm start
   ```

### Environment Variables

Create a `.env` file in the root directory:
```
OPENAI_API_KEY=your_openai_api_key_here
```

### Customization

- **Prompts**: Modify analysis prompts in `main.py`
- **UI Styling**: Adjust Tailwind classes in `frontend/src/App.js`
- **API Configuration**: Update CORS settings in FastAPI app

## Troubleshooting

**Common Issues:**

1. **"Invalid API Key" Error**:
   - Ensure your OpenAI API key is correctly set in `.env`
   - Check that your API key has sufficient credits

2. **CORS Errors**:
   - Verify both servers are running
   - Check CORS configuration in FastAPI app

3. **Image Analysis Fails**:
   - Ensure the image is clear and shows readable text
   - Try with higher resolution images
   - Check supported image formats

4. **Frontend Build Issues**:
   - Clear node modules: `rm -rf node_modules package-lock.json`
   - Reinstall: `npm install`

**Getting Help:**
- Check browser console for JavaScript errors
- Verify backend logs in terminal
- Ensure all dependencies are installed correctly

## License

This project is for educational and research purposes. Please ensure compliance with OpenAI's usage policies and terms of service.

## Future Enhancements

- Support for PDF uploads
- Multiple paper comparison
- Citation generation
- Export analysis results
- Integration with academic databases
- Multi-language support
- Real-time collaboration features
