# Delivery Management System

A comprehensive delivery management frontend application built with React and Tailwind CSS. This application provides a complete solution for managing parcel deliveries, pickup requests, and field agent assignments.

## Features

### 🚚 Delivery Management
- **Create Parcel**: Add new parcels with customer details and delivery information
- **Update Status**: Track and update parcel delivery status (Received, Out for Delivery, Delivered)
- **View Details**: Comprehensive parcel information and tracking
- **Delivery Timeline**: Visual timeline of delivery progress

### 📦 Pickup Management
- **Schedule Pickup**: Create pickup requests with customer details and preferred time
- **Assign Agents**: Assign field agents to pending pickup requests
- **Update Status**: Track pickup request progress
- **Agent Management**: View available agents and their current assignments

### 📊 Dashboard & Analytics
- **Summary Statistics**: Real-time overview of total parcels, deliveries, and pickup requests
- **Recent Activity**: Track recent system events and updates
- **Quick Actions**: Fast access to common tasks

### 🔍 Customer Tracking
- **Parcel Tracking**: Customers can track their parcels using parcel ID
- **Timeline View**: Detailed delivery timeline with status updates
- **Delivery Information**: Complete parcel and delivery details

## User Roles

### 👨‍💼 Staff Dashboard
- Create and manage parcels
- Update delivery statuses
- Assign field agents to pickups
- View comprehensive analytics

### 👤 Customer Tracking
- Track parcels using ID
- View delivery timeline
- Access delivery information

## Technology Stack

- **Frontend**: React 19.2.4
- **Routing**: React Router DOM 6.8.0
- **Styling**: Tailwind CSS 3.2.7
- **Icons**: Lucide React 0.263.1
- **Build Tool**: Create React App

## Project Structure

```
src/
 ├── components/
 │     ├── Navbar.jsx          # Navigation component
 │     ├── ParcelForm.jsx      # Parcel creation form
 │     ├── StatusUpdate.jsx    # Status update interface
 │     ├── PickupForm.jsx      # Pickup request form
 │     ├── AgentAssign.jsx     # Agent assignment interface
 │     └── Tracking.jsx        # Parcel tracking component
 │
 ├── pages/
 │     ├── Dashboard.jsx       # Main dashboard
 │     ├── CreateParcel.jsx   # Create parcel page
 │     ├── StatusUpdate.jsx   # Status update page
 │     ├── Pickup.jsx          # Pickup management page
 │     ├── AssignAgent.jsx     # Agent assignment page
 │     └── TrackingPage.jsx    # Customer tracking page
 │
 ├── services/
 │     └── api.js              # API service layer
 │
 └── App.jsx                   # Main application component
```

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) to view the application.

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm run eject` - Ejects from Create React App (one-way operation)

## API Integration

The application is configured to work with a backend API at `http://localhost:5000/api`. The API service layer (`src/services/api.js`) includes all necessary endpoints for:

- Parcel management (CRUD operations)
- Pickup request management
- Agent assignment
- Dashboard statistics
- Tracking information

To connect to your actual backend:

1. Update the `API_BASE_URL` in `src/services/api.js`
2. Ensure your backend implements the expected API endpoints
3. Remove mock data from components once the backend is connected

## Features in Detail

### Dashboard
- Real-time statistics cards with trend indicators
- Recent activity feed with timestamped events
- Quick action buttons for common tasks
- Responsive grid layout

### Parcel Management
- Comprehensive form with validation
- Customer information collection
- Address and description fields
- Success/error feedback

### Status Updates
- Visual status selection with icons
- Current status display for each parcel
- Real-time status updates
- Confirmation dialogs

### Pickup Management
- Scheduled pickup form with date/time selection
- Special instructions field
- Recent requests sidebar
- Status tracking

### Agent Assignment
- Visual interface for agent selection
- Pickup request management
- Agent availability status
- Assignment confirmation

### Customer Tracking
- Simple parcel ID input
- Detailed timeline view
- Status indicators with colors
- Complete parcel information display

## Responsive Design

The application is fully responsive and works seamlessly on:
- Desktop computers (1200px+)
- Tablets (768px - 1199px)
- Mobile devices (320px - 767px)

## Mock Data

Currently, the application uses mock data for demonstration purposes. This includes:
- Sample parcels and pickup requests
- Mock agent information
- Simulated API responses
- Dashboard statistics

To use real data, connect the application to your backend API and remove the mock data from the components.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
