# Full-Stack Ecommerce Server Code

This is the complete backend server code to work with your ecommerce frontend. The server handles file uploads and stores photos/videos permanently on the filesystem.

## Backend Files

### 1. package.json
```json
{
  "name": "ecommerce-server",
  "version": "1.0.0",
  "description": "Full-stack ecommerce server with file upload",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "multer": "^1.4.5-lts.1",
    "cors": "^2.8.5",
    "path": "^0.12.7",
    "fs": "^0.0.1-security"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  },
  "keywords": ["ecommerce", "upload", "express", "multer"],
  "author": "Your Name",
  "license": "MIT"
}
```

### 2. server.js
```javascript
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Create products.json file if it doesn't exist
const productsFile = path.join(__dirname, 'products.json');
if (!fs.existsSync(productsFile)) {
    const initialProducts = [
        {
            id: 1,
            name: "Sample Laptop",
            description: "High-performance laptop for professionals",
            price: 999.99,
            category: "Electronics",
            image: null,
            video: null,
            createdAt: new Date().toISOString()
        },
        {
            id: 2,
            name: "Wireless Headphones",
            description: "Premium wireless headphones with noise cancellation",
            price: 199.99,
            category: "Electronics", 
            image: null,
            video: null,
            createdAt: new Date().toISOString()
        }
    ];
    fs.writeFileSync(productsFile, JSON.stringify(initialProducts, null, 2));
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from frontend directory
app.use(express.static(path.join(__dirname, 'frontend')));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        // Generate unique filename with timestamp
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + extension);
    }
});

const fileFilter = (req, file, cb) => {
    // Allow images and videos
    const allowedMimes = [
        'image/jpeg', 'image/jpg', 'image/png', 'image/gif',
        'video/mp4', 'video/avi', 'video/mov', 'video/wmv'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only images and videos are allowed.'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: fileFilter
});

// Utility functions
const readProducts = () => {
    try {
        const data = fs.readFileSync(productsFile, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading products:', error);
        return [];
    }
};

const writeProducts = (products) => {
    try {
        fs.writeFileSync(productsFile, JSON.stringify(products, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing products:', error);
        return false;
    }
};

// API Routes

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Get all products
app.get('/api/products', (req, res) => {
    try {
        const products = readProducts();
        res.json({
            success: true,
            data: products,
            count: products.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching products',
            error: error.message
        });
    }
});

// Create new product with file upload
app.post('/api/products', upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'video', maxCount: 1 }
]), (req, res) => {
    try {
        const { name, description, price, category } = req.body;
        
        // Validation
        if (!name || !description || !price || !category) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: name, description, price, category'
            });
        }

        // Get current products and generate new ID
        const products = readProducts();
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        
        // Handle uploaded files
        const imagePath = req.files?.image ? `/uploads/${req.files.image[0].filename}` : null;
        const videoPath = req.files?.video ? `/uploads/${req.files.video[0].filename}` : null;
        
        // Create new product
        const newProduct = {
            id: newId,
            name: name.trim(),
            description: description.trim(),
            price: parseFloat(price),
            category: category.trim(),
            image: imagePath,
            video: videoPath,
            createdAt: new Date().toISOString()
        };
        
        // Add to products array
        products.push(newProduct);
        
        // Save to file
        if (writeProducts(products)) {
            res.status(201).json({
                success: true,
                message: 'Product created successfully',
                data: newProduct
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error saving product'
            });
        }
        
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
});

// Delete product
app.delete('/api/products/:id', (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        const products = readProducts();
        
        const productIndex = products.findIndex(p => p.id === productId);
        
        if (productIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        const product = products[productIndex];
        
        // Delete associated files
        if (product.image) {
            const imagePath = path.join(__dirname, product.image);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }
        
        if (product.video) {
            const videoPath = path.join(__dirname, product.video);
            if (fs.existsSync(videoPath)) {
                fs.unlinkSync(videoPath);
            }
        }
        
        // Remove product from array
        products.splice(productIndex, 1);
        
        // Save updated products
        if (writeProducts(products)) {
            res.json({
                success: true,
                message: 'Product deleted successfully'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error deleting product'
            });
        }
        
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Error handling middleware
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'File too large. Maximum size is 10MB.'
            });
        }
    }
    
    res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📁 Uploads directory: ${uploadsDir}`);
    console.log(`📄 Products file: ${productsFile}`);
});
```

### 3. .gitignore
```
node_modules/
uploads/
*.log
.env
.DS_Store
```

## Setup Instructions

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Create Frontend Directory
Create a `frontend` folder and put your HTML, CSS, and JS files there:
```
project/
├── server.js
├── package.json
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── uploads/ (created automatically)
└── products.json (created automatically)
```

### Step 3: Start the Server
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

- **GET** `/api/health` - Server health check
- **GET** `/api/products` - Get all products
- **POST** `/api/products` - Create product with file upload
- **DELETE** `/api/products/:id` - Delete product by ID
- **GET** `/uploads/:filename` - Serve uploaded files

## Features

✅ **Persistent Storage**: Photos stored on server filesystem  
✅ **File Upload**: Images and videos up to 10MB  
✅ **File Validation**: Only allows safe file types  
✅ **Unique Filenames**: Prevents naming conflicts  
✅ **CORS Support**: Frontend-backend communication  
✅ **Error Handling**: Comprehensive error responses  
✅ **Auto-cleanup**: Deletes files when products are removed  

## File Storage

- All uploaded files are stored in the `uploads/` folder
- Files are accessible via `/uploads/:filename` URLs
- Photos persist across server restarts and browser clearing
- Unique filenames prevent conflicts between uploads

This creates a complete full-stack ecommerce solution where uploaded photos remain permanently available!