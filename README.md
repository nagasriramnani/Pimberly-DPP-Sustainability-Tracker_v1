# Pimberly DPP Sustainability Tracker v1

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.x-blue.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF.svg)](https://vitejs.dev/)

## Overview

The **Pimberly DPP Sustainability Tracker v1** is a comprehensive Digital Product Passport (DPP) solution designed to help businesses track, manage, and report on product sustainability metrics in compliance with EU regulations. This application integrates with Pimberly PIM to provide real-time sustainability insights, carbon footprint tracking, and regulatory compliance reporting.

### Key Highlights

- 🌱 **EU DPP Compliance**: Full alignment with EU Digital Product Passport regulations
- 📊 **Real-time Analytics**: Interactive dashboards for sustainability metrics
- 🔄 **Pimberly Integration**: Seamless connection with Pimberly PIM system
- 📱 **Responsive Design**: Works flawlessly across all devices
- ♻️ **Circular Economy**: Track product lifecycle and recyclability
- 🌍 **Carbon Tracking**: Monitor and report carbon footprint data

## Features

### Core Functionality

- **Product Sustainability Dashboard**
  - Visual representation of sustainability scores
  - Carbon footprint calculations and tracking
  - Material composition analysis
  - Recyclability indicators

- **DPP Compliance Module**
  - Automated compliance checking against EU regulations
  - Generate DPP-compliant reports
  - Export data in standardized formats
  - Regulatory update notifications

- **Pimberly PIM Integration**
  - Real-time data synchronization
  - Automatic product data import
  - Bi-directional updates
  - Custom field mapping

- **Reporting & Analytics**
  - Customizable sustainability reports
  - Export to PDF, Excel, and JSON
  - Historical trend analysis
  - Comparative product analysis

- **User Management**
  - Role-based access control
  - Multi-tenant support
  - Audit logging
  - Activity tracking

## Technology Stack

### Frontend
- **React 18.x** - UI framework
- **Vite 5.x** - Build tool and dev server
- **TypeScript** - Type-safe development (optional)
- **Tailwind CSS** - Utility-first styling
- **Chart.js / Recharts** - Data visualization
- **React Router** - Client-side routing

### Backend Integration
- **Pimberly API** - Product Information Management
- **REST API** - Standard HTTP communication
- **JWT Authentication** - Secure access tokens

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Vitest** - Unit testing
- **Git** - Version control

## Installation

### Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher) or **yarn** (v1.22.0 or higher)
- **Git** for version control

### Quick Start

#### Option 1: Use Your Preferred IDE

If you want to work locally using your own IDE, you can clone this repo or download it into a local directory.

```bash
# Step 1: Clone the repository using the project's Git URL
git clone https://github.com/nagasriramnani/Pimberly-DPP-Sustainability-Tracker_v1.git

# Step 2: Navigate to the project directory
cd Pimberly-DPP-Sustainability-Tracker_v1

# Step 3: Install the necessary dependencies
npm install

# Step 4: Create environment configuration
cp .env.example .env

# Step 5: Start the development server with auto-reloading and instant preview
npm run dev
```

The application will be available at `http://localhost:5173`

#### Option 2: Edit Files Directly in GitHub

- Navigate to the desired file(s)
- Click the "Edit" button (pencil icon) at the top right of the file view
- Make your changes and commit directly to the repository

### Environment Configuration

Create a `.env` file in the root directory with the following variables:

```env
# Pimberly API Configuration
VITE_PIMBERLY_API_URL=https://api.pimberly.com/v1
VITE_PIMBERLY_API_KEY=your_api_key_here
VITE_PIMBERLY_TENANT_ID=your_tenant_id

# Application Configuration
VITE_APP_NAME=Pimberly DPP Tracker
VITE_APP_VERSION=1.0.0
VITE_API_TIMEOUT=30000

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_DEBUG=false

#openAI
OpenAI_KEY = " Your Open AI Key"
```

## Usage

### Starting the Development Server

```bash
npm run dev
```

This starts the Vite development server with hot module replacement (HMR).

### Building for Production

```bash
# Create optimized production build
npm run build

# Preview production build locally
npm run preview
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test:watch

# Generate coverage report
npm test:coverage
```

### Code Quality

```bash
# Lint code
npm run lint

# Fix linting issues automatically
npm run lint:fix

# Format code with Prettier
npm run format
```

## Project Structure

```
Pimberly-DPP-Sustainability-Tracker_v1/
├── public/                  # Static assets
│   ├── images/
│   └── favicon.ico
├── src/
│   ├── assets/             # Images, fonts, etc.
│   ├── components/         # Reusable React components
│   │   ├── common/        # Common UI components
│   │   ├── dashboard/     # Dashboard-specific components
│   │   └── reports/       # Reporting components
│   ├── contexts/          # React contexts
│   ├── hooks/             # Custom React hooks
│   ├── layouts/           # Page layouts
│   ├── pages/             # Page components
│   │   ├── Dashboard.jsx
│   │   ├── Products.jsx
│   │   ├── Reports.jsx
│   │   └── Settings.jsx
│   ├── services/          # API services
│   │   ├── pimberly.js   # Pimberly API integration
│   │   └── analytics.js   # Analytics service
│   ├── utils/             # Utility functions
│   ├── App.jsx            # Main App component
│   └── main.jsx           # Application entry point
├── tests/                  # Test files
├── .env.example           # Environment variables template
├── .eslintrc.js           # ESLint configuration
├── .gitignore             # Git ignore rules
├── index.html             # HTML entry point
├── package.json           # Dependencies and scripts
├── vite.config.js         # Vite configuration
└── README.md              # This file
```

## DPP Compliance Features

### EU Digital Product Passport Requirements

This application helps meet the following EU DPP requirements:

1. **Product Identification**
   - Unique product identifiers (GTIN, SKU)
   - Manufacturer information
   - Product classification

2. **Sustainability Information**
   - Material composition
   - Carbon footprint (cradle-to-gate)
   - Energy consumption data
   - Water usage metrics

3. **Circularity Metrics**
   - Recyclability score
   - Recycled content percentage
   - End-of-life instructions
   - Repair and maintenance guidelines

4. **Supply Chain Transparency**
   - Origin of materials
   - Manufacturing locations
   - Transportation impact
   - Supplier compliance certifications

5. **Regulatory Compliance**
   - REACH compliance status
   - RoHS compliance
   - WEEE registration
   - Battery passport (if applicable)

## API Integration

### Pimberly API Connection

The application connects to Pimberly PIM using their REST API:

```javascript
import { PimberlyClient } from './services/pimberly';

const client = new PimberlyClient({
  apiUrl: process.env.VITE_PIMBERLY_API_URL,
  apiKey: process.env.VITE_PIMBERLY_API_KEY,
  tenantId: process.env.VITE_PIMBERLY_TENANT_ID
});

// Fetch product data
const products = await client.getProducts({
  filter: { category: 'electronics' },
  fields: ['sustainability_score', 'carbon_footprint']
});
```

### Available API Methods

- `getProducts(options)` - Retrieve product list
- `getProductById(id)` - Get single product details
- `updateProduct(id, data)` - Update product information
- `getSustainabilityData(productId)` - Fetch sustainability metrics
- `generateDPPReport(productId)` - Create DPP compliance report

## Contributing

We welcome contributions to improve the Pimberly DPP Sustainability Tracker! Here's how you can help:

### How to Contribute

1. **Fork the Repository**
   ```bash
   # Click the 'Fork' button on GitHub
   ```

2. **Clone Your Fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/Pimberly-DPP-Sustainability-Tracker_v1.git
   cd Pimberly-DPP-Sustainability-Tracker_v1
   ```

3. **Create a Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

4. **Make Your Changes**
   - Write clean, documented code
   - Follow existing code style
   - Add tests for new features
   - Update documentation as needed

5. **Commit Your Changes**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

6. **Push to Your Fork**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Create a Pull Request**
   - Go to the original repository
   - Click "New Pull Request"
   - Select your branch and describe your changes

### Commit Message Convention

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

### Code Style Guidelines

- Use meaningful variable and function names
- Write comments for complex logic
- Keep functions small and focused
- Follow React best practices and hooks rules
- Ensure all tests pass before submitting PR

## Troubleshooting

### Common Issues

**Issue: Development server won't start**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Issue: API connection errors**
- Verify your `.env` file contains correct credentials
- Check that Pimberly API is accessible
- Ensure API key has proper permissions

**Issue: Build fails**
```bash
# Clear Vite cache
rm -rf node_modules/.vite
npm run build
```

## Roadmap

### Version 1.1 (Planned)
- [ ] Advanced filtering and search capabilities
- [ ] Bulk product import/export
- [ ] Custom dashboard widgets
- [ ] Email notification system

### Version 2.0 (Future)
- [ ] Machine learning for sustainability predictions
- [ ] Blockchain integration for supply chain verification
- [ ] Mobile app (iOS/Android)
- [ ] Multi-language support
- [ ] Advanced analytics and AI insights

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, questions, or feedback:

- **Email**: support@example.com
- **GitHub Issues**: [Create an issue](https://github.com/nagasriramnani/Pimberly-DPP-Sustainability-Tracker_v1/issues)
- **Documentation**: [Wiki](https://github.com/nagasriramnani/Pimberly-DPP-Sustainability-Tracker_v1/wiki)

## Acknowledgments

- Thanks to the Pimberly team for their excellent PIM platform
- EU Commission for DPP regulatory framework
- Open source community for the amazing tools and libraries

## Authors

- **Naga Sri Ram Nani** - *Initial work* - [nagasriramnani](https://github.com/nagasriramnani)

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for a detailed history of changes.

---

**Made with ♥ for a sustainable future** 🌍
