# Imhoteb: Image Color Extractor 🎨

A Flask web application that extracts dominant colors from uploaded images and displays them in an interactive sunburst chart visualization.

## Live Demo

[View the Deployed Application](https://imhoteb.onrender.com/)

## Features

- Upload images in various formats (PNG, JPG, JPEG, etc.)
- Automatic color extraction from images
- Interactive sunburst chart visualization using Plotly
- Responsive web interface
- Color values displayed in hexadecimal format
- Image resizing for optimal processing

## Technologies Used

- **Backend**: Flask (Python web framework)
- **Image Processing**: PIL (Pillow) for image manipulation
- **Color Extraction**: extcolors library
- **Visualization**: Plotly for interactive charts
- **Data Processing**: pandas for data manipulation
- **Frontend**: HTML, CSS, JavaScript
- **Color Utilities**: webcolors for color format conversion

## Installation

### Prerequisites

- Python 3.7 or higher
- pip (Python package installer)

### Setup Instructions

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd image_color_extractor
   ```

2. **Create a virtual environment** (recommended)

   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

## Usage

### Running the Application

1. **Start the Flask development server**

   ```bash
   python main.py
   ```

2. **Open your web browser** and navigate to:

   ```
   http://localhost:5000
   ```

3. **Upload an image** by clicking on the file input and selecting your desired image

4. **View results** - The application will display an interactive sunburst chart showing the extracted colors

### Running in Production

For production deployment, you can use Gunicorn (included in requirements.txt):

```bash
gunicorn -w 4 -b 0.0.0.0:8000 main:app
```

## How It Works

1. **Image Upload**: Users upload an image through the web interface
2. **Image Processing**: The application resizes the image to 300x300 pixels for consistent processing
3. **Color Extraction**: Uses the `extcolors` library to extract dominant colors from the image
4. **Color Conversion**: Converts RGB values to hexadecimal format using `webcolors`
5. **Visualization**: Creates an interactive sunburst chart using Plotly to display the extracted colors
6. **Results Display**: Shows the visualization on a results page with navigation back to home

## Project Structure

```
image_color_extractor/
│
├── main.py                 # Flask application and routes
├── requirements.txt        # Python dependencies
├── README.md              # Project documentation
├── .gitignore             # Git ignore patterns
│
└── templates/
    ├── index.html         # Home page with upload form
    └── colors.html        # Results page with color visualization
```

## API Endpoints

- `GET /` - Home page with image upload form
- `POST /get-image` - Process uploaded image and return color visualization

## Dependencies

| Package   | Version | Purpose                      |
| --------- | ------- | ---------------------------- |
| flask     | Latest  | Web framework                |
| extcolors | Latest  | Color extraction from images |
| webcolors | Latest  | Color format conversion      |
| pillow    | Latest  | Image processing             |
| plotly    | Latest  | Interactive visualizations   |
| pandas    | Latest  | Data manipulation            |
| gunicorn  | Latest  | Production WSGI server       |

## License

This project is open source and available under the [MIT License](LICENSE).

---

**Note**: This application processes images locally and does not store uploaded images on the server.
