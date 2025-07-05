# CannaTwin - Cannabis Cultivation Analytics Platform

## Overview

CannaTwin is a sophisticated cannabis cultivation analytics platform that combines cutting-edge technologies to deliver intelligent, actionable insights for modern growers. Built with React, Express, and PostgreSQL. The application helps growers track environmental conditions, manage grow cycles, record harvests, and monitor plant health across multiple cultivation rooms. It features a modern dashboard with real-time environmental metrics, data visualization, comprehensive cultivation logging, and advanced AI-powered cultivation assistance with RAG capabilities.

The platform now includes sophisticated AI features powered by DeepSeek AI that provide:
- Dynamic grow plans personalized to specific strains and growing conditions
- Predictive issue detection to prevent problems before they occur
- Strain-specific optimization recommendations based on genetics and user data
- Environmental analysis and plant health troubleshooting

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **UI Library**: Shadcn/ui components with Radix UI primitives
- **Styling**: Tailwind CSS with custom cannabis-themed design system
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter for client-side routing
- **Build Tool**: Vite with development optimizations

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database Layer**: Drizzle ORM for type-safe database operations
- **Session Management**: PostgreSQL-backed sessions with connect-pg-simple
- **Development**: Hot reload with tsx for server-side development

## Key Components

### Database Schema
The system uses a PostgreSQL database with the following core entities:
- **Users**: Authentication and role management (growers)
- **Grows**: Individual cultivation cycles with strain, stage, and location tracking
- **Environmental Readings**: Temperature, humidity, CO2, light intensity, pH, and airflow measurements
- **Harvests**: Yield tracking with weight, quality, and cannabinoid content
- **Lighting Schedules**: Automated lighting control and scheduling
- **Plant Observations**: Growth tracking and health monitoring
- **System Alerts**: Notifications for environmental conditions and system events

### API Structure
RESTful API endpoints organized by resource:
- `/api/grows` - Grow cycle management
- `/api/environmental-readings` - Environmental data logging
- `/api/harvests` - Harvest recording and tracking
- `/api/lighting-schedules` - Lighting automation
- `/api/plant-observations` - Plant health monitoring
- `/api/system-alerts` - Alert management
- `/api/dashboard/summary` - Aggregated dashboard data
- `/api/kpis/compliance` - Compliance KPIs (Metrc matching, COA turnaround, regulatory delays)
- `/api/kpis/cultivation` - Cultivation KPIs (grams/sqft, grams/kWh, wet-to-dry loss, harvest timing, trimming efficiency)
- `/api/kpis/financial` - Financial KPIs (cost per gram, gross margins, cost allocation breakdown)

### Frontend Features
- **Dashboard**: Real-time metrics with environmental charts and grow status
- **Environment Monitor**: Environmental condition tracking and visualization
- **Lighting Control**: Automated lighting schedule management
- **Harvest Logs**: Comprehensive harvest tracking and quality assessment
- **Plant Health**: Growth monitoring and observation logging
- **AI Assistant**: Advanced RAG-powered cultivation guidance and optimization
- **KPI Dashboard**: Comprehensive business intelligence with compliance, cultivation, and financial metrics
- **Reports**: Data analytics and cultivation insights
- **Settings**: System configuration and user preferences

### AI-Powered Features
- **Dynamic Grow Plans**: Strain-specific cultivation schedules that adapt based on real-time sensor data and environmental conditions
- **Predictive Issue Detection**: Machine learning analysis of environmental patterns to predict and prevent mold, nutrient deficiencies, and pest infestations
- **Strain-Specific Optimization**: Genetic profile analysis with cultivation recommendations based on cannabinoid/terpene profiles and best practices
- **Environmental Analysis**: Real-time assessment of growing conditions with actionable optimization suggestions
- **Plant Health Diagnostics**: Symptom-based troubleshooting with treatment recommendations
- **Harvest Timing Predictions**: Optimal harvest window calculations based on plant development and environmental factors

## Data Flow

1. **Environmental Sensors** → API endpoints → Database storage → Real-time dashboard updates
2. **User Input** → Form validation (Zod schemas) → API mutations → Database updates → UI refresh
3. **Dashboard Queries** → Aggregated data fetching → Chart rendering → Metrics display
4. **Alert System** → Environmental thresholds → Notification generation → User alerts

## External Dependencies

### Database
- **NeonDB**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle Kit**: Database migrations and schema management

### Development Tools
- **Replit**: Development environment with integrated PostgreSQL
- **Vite Plugins**: Runtime error handling and cartographer integration

### UI Components
- **Radix UI**: Accessible component primitives
- **Lucide React**: Icon library optimized for React
- **TailwindCSS**: Utility-first styling framework
- **React Hook Form**: Form handling with validation
- **Date-fns**: Date manipulation utilities

## Deployment Strategy

### Development
- Runs on Replit with hot reload enabled
- PostgreSQL module automatically provisioned
- Port 5000 with proxy configuration for API routes
- Environment variables for database connection

### Production Build
- Frontend: Vite build output to `dist/public`
- Backend: ESBuild bundling to `dist/index.js`
- Single server deployment serving both API and static assets
- Database migrations via Drizzle Kit

### Environment Configuration
- `DATABASE_URL`: PostgreSQL connection string (required)
- `NODE_ENV`: Environment detection for development features
- Session configuration with PostgreSQL store

## Changelog
- June 27, 2025: Initial setup with comprehensive cannabis cultivation management system
- June 27, 2025: Added AI assistant with RAG capabilities using OpenAI GPT-4o for cultivation insights
- June 27, 2025: Seeded database with realistic cultivation data across all modules (9 grows, 93+ readings, 8 harvests)
- June 27, 2025: Implemented advanced AI features - dynamic grow plans, predictive issue detection, and strain-specific optimization
- July 1, 2025: Enhanced RAG model with LLM-like intelligence - advanced environmental analytics, predictive facility insights, and intelligent fallback system for API quota management
- July 2, 2025: Integrated DeepSeek AI to replace OpenAI for the RAG model - provides more cost-effective and reliable AI responses with higher rate limits and better cultivation-specific performance
- July 2, 2025: Added comprehensive KPI dashboard with compliance metrics (Metrc matching, COA turnaround, regulatory delays), cultivation efficiency metrics (grams/sqft, grams/kWh, wet-to-dry loss, harvest timing, trimming efficiency), and financial analytics (cost per gram, gross margins, cost allocation breakdown)
- July 2, 2025: Completed comprehensive compliance integration system with Metrc, BioTrack, and Canix APIs, featuring real-time track-and-trace synchronization, automated discrepancy detection, digital audit logs, and comprehensive sync history tracking with full API endpoints and interactive dashboard
- July 2, 2025: Reorganized AI features under dedicated AI tab with 4 specialized tools: Strain-Specific Forecasting (yield/THC/harvest predictions), Anomaly Detection (mold/pest/humidity alerts), Cost vs Yield Optimizer (grams-per-watt maximization), and Compliance Alert AI (tag mismatches/test failure prevention)
- July 2, 2025: **MAJOR ARCHITECTURE TRANSFORMATION**: Implementing comprehensive multi-tenant SaaS architecture with account-level data isolation, subscription-based access control (Free/Pro/Enterprise tiers), role-based permissions (Super Admin/Account Admin/Team Members), invitation system, activity logging, and complete tenant separation for cultivation data
- July 3, 2025: **HARVEST MODULE TRANSFORMATION**: Renamed "Harvest Logs" to "Harvest" and completely restructured with enhanced data architecture including harvest batches, individual plant tracking, performance metrics, BPT (Base Point Temperature) readings, and cultivation inputs tracking. Added comprehensive tabular plant reporting, inputs chart visualization, and BPT analysis dashboard with professional cannabis industry design.
- July 3, 2025: **PLANTS MODULE IMPLEMENTATION**: Renamed "Plant Health" to "Plants" and created comprehensive tabular reporting system with advanced filtering capabilities including date range filters (From/To), facility selection, plant type selection, and search functionality. Added summary analytics showing total plants, average grams per plant, average yield, and average quality scores with detailed plant data table displaying plant ID, type, strain, facility, room, planted/harvest dates, yield metrics, quality ratings, and health status indicators.
- July 3, 2025: **COMPREHENSIVE DATA ENTRY FORMS SYSTEM**: Implemented complete user data entry forms based on database schema analysis. Created 6 essential forms: NewGrowForm (cultivation cycle creation), EnvironmentalReadingForm (manual sensor data), HarvestBatchForm (harvest recording), PlantObservationForm (health monitoring), PlantEntryForm (plant registration), and LightingScheduleForm (automation setup). All forms feature professional UI with validation, error handling, real-time data updates, and integration with existing Create buttons throughout the application. Forms support dropdown selection of active grows, comprehensive field validation with Zod schemas, and automatic cache invalidation for seamless data flow.
- July 3, 2025: **PLANTS PAGE DUAL FUNCTIONALITY**: Enhanced Plants page with comprehensive plant management capabilities. Added two distinct action buttons: "Add Plant" (emerald outline style) for registering new plants with detailed information including METRC tags, strain details, location data, growth parameters, and health status; and "Add Observation" (solid emerald style) for recording health observations on existing plants. Plant Entry form captures comprehensive cultivation data including batch association, plant positioning, expected harvest dates, and initial measurements.
- July 3, 2025: **COMPREHENSIVE IMPORT SYSTEM**: Implemented complete bulk import functionality with CSV/Excel templates across all data entry forms. Created sophisticated ImportDialog component with dual-tab interface (Upload Data/Download Template), file validation, progress tracking, and error handling. Added import capabilities to Environment page (Import Data - emerald), Harvest page (Import Data - green), Plants page (Import Plants - blue, Import Observations - purple), and Lighting page (Import - yellow). Each import type includes pre-configured templates with sample data, column validation, and bulk processing endpoints for efficient data migration and management.
- July 3, 2025: **IOT INTEGRATION SYSTEM**: Implemented comprehensive real-time IoT sensor integration with popular grow equipment brands. Created complete IoT Integration page with device discovery, registration, real-time monitoring, and analytics dashboard. Added IoT database schema (iotDevices, iotSensorReadings, iotDeviceAlerts, iotIntegrationConfigs) with multi-tenant support. Built IoT service layer with device management, sensor data processing, alert system, and sample data generation. Added IoT Integration to sidebar navigation with Wifi icon and comprehensive authentication handling with user-friendly login prompts.
- July 3, 2025: **THREE-SOURCE DATA COLLECTION ARCHITECTURE**: Enhanced platform to support comprehensive data collection from three primary sources: 1) Manual Entry Forms (immediate data input), 2) Import Options (bulk CSV/Excel upload), and 3) IoT Sensor Data (automated real-time collection). IoT sensors now automatically populate environmental readings and photosynthesis metrics from real-time sensor data, creating seamless integration between hardware sensors and cultivation analytics. Added bulk sensor data processing endpoints for high-volume IoT data streams.
- July 4, 2025: **COMPREHENSIVE IOT INTEGRATION ACROSS ALL DATA COLLECTION PAGES**: Implemented strategic IoT sensor integration buttons across all key data collection pages to complete the three-source architecture. Added "IoT Sensors" buttons to Environment (blue), Harvest (blue), Plants (blue), and Lighting (blue) pages alongside existing Import and Manual Entry options. Users can now seamlessly access IoT sensor configuration from any data collection context, creating unified access to automated sensor data across the entire cultivation workflow. Fixed remaining database schema alignment issues for IoT tables to ensure full functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

### Strategic Direction
- Focus on prescriptive analytics over descriptive analytics
- Transform data visualization into actionable guidance
- Bridge the gap between "what happened" to "what to do next"
- Prioritize AI-powered recommendations that drive cultivation decisions
- Emphasize outcome-based grouping (yield optimization, quality enhancement, risk mitigation)
- User wants conceptualization of UX patterns rather than immediate feature building