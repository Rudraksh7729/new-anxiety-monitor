# Anxiety Monitor - Health Monitoring System

A comprehensive health monitoring application that tracks vital signs and provides real-time stress detection with integrated breathing exercises for anxiety management.

## 🌟 Features

- **Real-time Health Monitoring**
  - Heart Rate tracking (BPM)
  - Blood Oxygen saturation (SpO2)
  - Galvanic Skin Response (GSR)
  - Automated stress level detection

- **User Management**
  - Personal ID tracking
  - Health condition profiling
  - Individual user dashboards

- **Stress Management**
  - Real-time stress level indicators
  - Interactive breathing exercises
  - Guided 4-4-4 breathing technique
  - Visual breathing animations

- **Responsive Design**
  - Mobile-friendly interface
  - Modern gradient aesthetics
  - Smooth animations and transitions
  - Accessible UI components

## 🛠️ Technology Stack

- **Frontend**: React 19.2.5
- **Build Tool**: Create React App
- **Styling**: CSS3 with animations
- **Sensors**: ESP8266, MAX30100, GSR
- **State Management**: React Hooks (useState, useEffect)

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager
- Modern web browser (Chrome, Firefox, Safari, Edge)

## 🚀 Getting Started

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd anxiety-fresh
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Production Build

Create an optimized production build:

```bash
npm run build
```

The build artifacts will be stored in the `build/` directory.

## 📱 Usage

### 1. Login/Registration
- Enter your Person ID (e.g., P001)
- Select your health condition (optional)
- Click "Start Monitoring" to proceed

### 2. Dashboard Navigation
- View real-time health metrics
- Monitor stress levels (Normal/Elevated/High)
- Access breathing exercises

### 3. Breathing Exercises
- Click "Start Breathing Exercise"
- Follow the animated guide
- Complete the 3-phase breathing cycle:
  - Inhale (4 seconds)
  - Hold (4 seconds)  
  - Exhale (4 seconds)

## 🎨 Features Overview

### Health Metrics Display
- **Heart Rate**: Real-time BPM monitoring with color-coded indicators
- **SpO2**: Oxygen saturation levels
- **GSR**: Galvanic skin response measurements
- **Stress Level**: Automated detection based on vital signs

### Stress Detection Algorithm
```
Normal: Heart Rate ≤ 85 BPM AND GSR ≤ 550 μS
Elevated: Heart Rate 85-95 BPM OR GSR 550-580 μS
High: Heart Rate > 95 BPM OR GSR > 580 μS
```

### Breathing Exercise
- Visual circle animation expanding/contracting
- Phase indicators (Inhale → Hold → Exhale)
- Countdown timer for each phase
- Progress tracking
- Manual completion option

## 🧪 Testing

Run the test suite:

```bash
npm test
```

## 📦 Project Structure

```
anxiety-fresh/
├── public/
│   ├── index.html          # HTML template
│   ├── favicon.ico         # Site favicon
│   └── manifest.json       # PWA manifest
├── src/
│   ├── App.js             # Main application component
│   ├── App.css            # Application styles
│   ├── index.js           # Application entry point
│   └── index.css          # Global styles
├── package.json           # Project dependencies
└── README.md             # Project documentation
```

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory for environment-specific configuration:

```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SENSOR_UPDATE_INTERVAL=3000
```

### Customization
- **Update Interval**: Modify the `setInterval` duration in `App.js` (default: 3000ms)
- **Stress Thresholds**: Adjust stress detection values in the health data simulation
- **Breathing Duration**: Change countdown values in the breathing exercise component

## 🎯 Future Enhancements

- [ ] Integration with real sensor hardware (ESP8266)
- [ ] Historical health data tracking and charts
- [ ] User authentication and database integration
- [ ] Mobile app version (React Native)
- [ ] Push notifications for high stress alerts
- [ ] Multi-language support
- [ ] Dark mode theme
- [ ] Export health reports
- [ ] Integration with health wearables
- [ ] ML-based stress prediction

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- **Rishav** - *Initial development*

## 🙏 Acknowledgments

- React team for the amazing framework
- Create React App for the project scaffold
- Medical sensor integration guidance
- UI/UX inspiration from modern health apps

## 📞 Support

For support, please email support@example.com or open an issue in the repository.

## 🗺️ Roadmap

### Phase 1: Core Features ✅
- [x] Basic UI implementation
- [x] Health metrics display
- [x] Breathing exercise integration
- [x] Stress level detection

### Phase 2: Hardware Integration
- [ ] ESP8266 connectivity
- [ ] MAX30100 sensor integration
- [ ] GSR sensor integration
- [ ] Real-time data streaming

### Phase 3: Advanced Features
- [ ] Data persistence
- [ ] User authentication
- [ ] Historical data visualization
- [ ] Alert system

### Phase 4: Production Ready
- [ ] Performance optimization
- [ ] Security hardening
- [ ] Testing coverage
- [ ] Deployment automation

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.

### `npm run build`

Builds the app for production to the `build` folder.
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.
Your app is ready to be deployed!

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

---

**Built with ❤️ for better health monitoring**
