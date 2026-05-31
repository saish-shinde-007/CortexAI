# CortexAI - Advanced AI Automation Platform

A comprehensive AI-powered web automation and data extraction platform that surpasses anon.com with superior features and a beautiful, modern UI.

## 🚀 Features

### Core Features (Beyond anon.com)
- **Visual Workflow Builder**: Drag-and-drop interface for creating complex automation workflows
- **AI Agent Studio**: Create, manage, and monitor intelligent automation agents
- **Advanced Data Extraction**: Extract structured data from any website with multiple output formats
- **Real-time Monitoring**: Comprehensive analytics and monitoring dashboard
- **Stealth Mode**: Advanced anti-detection with proxy rotation and fingerprint masking
- **API Integration**: RESTful API for programmatic access
- **Multi-format Export**: JSON, CSV, XML, and Excel export options

### Enhanced Features
- **Modern UI/UX**: Beautiful, responsive design with dark/light themes
- **Real-time Collaboration**: Team features and shared workspaces
- **Advanced Analytics**: Detailed performance metrics and insights
- **Custom Integrations**: Support for custom web applications
- **Security**: Enterprise-grade security with SOC 2 compliance
- **Scalability**: Cloud-native architecture for high performance

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **State Management**: Context API, Zustand
- **UI Components**: Custom design system with Framer Motion
- **Charts**: Recharts for data visualization
- **Drag & Drop**: React Beautiful DnD
- **Icons**: Lucide React
- **Build Tool**: Create React App

## 🚀 Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm start
   ```

3. **Open in Browser**
   Navigate to `http://localhost:3000`

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
├── contexts/           # React contexts for state management
├── pages/              # Main application pages
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
└── assets/             # Static assets
```

## 🎨 Design System

The application uses a comprehensive design system with:
- **Color Palette**: Primary, secondary, accent, success, warning, and error colors
- **Typography**: Inter font family with multiple weights
- **Components**: Consistent button, card, input, and modal components
- **Animations**: Smooth transitions and micro-interactions
- **Responsive**: Mobile-first responsive design

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
REACT_APP_API_URL=http://localhost:8000
REACT_APP_WS_URL=ws://localhost:8000
```

### Tailwind Configuration
The project uses a custom Tailwind configuration with extended colors and animations. See `tailwind.config.js` for details.

## 📊 Features Comparison

| Feature | anon.com | CortexAI |
|---------|----------|----------|
| Visual Workflow Builder | ✅ | ✅ Enhanced |
| AI Agents | ✅ | ✅ Advanced |
| Data Extraction | ✅ | ✅ Multi-format |
| Monitoring | ✅ | ✅ Real-time |
| Stealth Mode | ✅ | ✅ Advanced |
| API Access | ✅ | ✅ RESTful |
| UI/UX | Basic | 🚀 Superior |
| Analytics | Limited | 🚀 Comprehensive |
| Collaboration | ❌ | ✅ Team Features |
| Custom Integrations | Limited | ✅ Extensive |

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel --prod
```

### Deploy to Netlify
```bash
npm run build
# Upload dist/ folder to Netlify
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Contact: support@cortexai.com
- Documentation: https://docs.cortexai.com

## 🎯 Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced AI models integration
- [ ] Enterprise SSO
- [ ] Advanced scheduling
- [ ] Multi-language support
- [ ] Plugin system

---

Built with ❤️ by the CortexAI team
