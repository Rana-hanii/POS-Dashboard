# 🍽️ Sahm Smart Restaurant POS Dashboard

## Hiring Quest Submission

**Candidate:** Rana Hani Madkour

**Position:** Front-End Angular Engineer (Mid-Level)

---

# Project Overview

This project is a modern browser-based Restaurant POS Dashboard built for Sahm Food as part of the Hiring Quest.

The objective was not simply to build CRUD screens, but to demonstrate enterprise frontend engineering practices by creating a scalable, maintainable, and high-performance Angular application that simulates a real restaurant environment.

The dashboard supports multiple operational roles working simultaneously, including:

- Cashiers
- Branch Managers
- Kitchen Staff
- Customer Support

The application simulates real-time restaurant operations through a mock backend, asynchronous updates, AI-assisted workflows, offline support, and production-inspired architecture.

---

# Technology Stack

- Angular 21 (Standalone)
- TypeScript (Strict Mode)
- Angular Signals
- RxJS
- Tailwind CSS v4
- ApexCharts
- Mock Service Worker (MSW)
- IndexedDB
- Vitest
- Angular Testing Library

---

# Core Features

## Executive Dashboard

Provides a real-time overview of restaurant performance.

Features:

- Revenue KPIs
- Orders Summary
- Popular Products
- Staff Performance
- Revenue Analytics
- Deferred Loading
- Skeleton Loading
- Error Handling

---

## Live Orders Workspace

The operational center of the POS system.

Features:

- Live Order Updates
- Multi-channel Orders
- Order Status Workflow
- Search & Filters
- Priority Management
- Order Details
- Fake WebSocket Simulation

---

## AI Order Assistant

Each order contains an AI-powered recommendation panel.

Features:

- Upselling Suggestions
- Allergy Warnings
- Delivery Risks
- Kitchen Overload Alerts
- Streaming Responses
- Retry Strategy
- Error Recovery

---

## Kitchen Load Monitor

Monitors kitchen performance in real time.

Features:

- Kitchen Capacity
- Station Monitoring
- Queue Management
- Delay Detection
- Live Utilization
- Priority Updates

---

## Advanced Product Search

High-performance product searching.

Features:

- Instant Search
- Debounced Search
- Category Filters
- Keyboard Navigation
- Recent Searches
- Highlighted Results
- Virtual Scroll

---

## Inventory Management

Inventory monitoring and stock management.

Features:

- Product Catalog
- Categories
- Stock Monitoring
- Search
- Filters
- Low Stock Alerts

---

## Reports & Analytics

Business reporting dashboard.

Features:

- Revenue Reports
- Sales Analytics
- Staff Performance
- Product Performance
- Charts
- CSV Export

---

## Notification Center

Real-time notification system.

Features:

- Live Notifications
- Read / Unread
- Priority Levels
- Archive
- Filtering

---

## Settings

Application customization.

Features:

- Theme
- Density
- Preferences
- Offline Settings

---

## Offline Support

The application continues working during connection loss.

Features:

- Offline Detection
- IndexedDB Cache
- Request Queue
- Optimistic Updates
- Automatic Synchronization
- Retry Strategy

---

## AI Operations Assistant

AI-powered operational assistant.

Features:

- AI Chat
- Suggested Prompts
- Conversation History
- Streaming Responses
- Restaurant Insights
- Orders Summary
- Kitchen Summary
- Revenue Summary

---

# Architecture

The project follows a Feature-Based Architecture combined with Atomic Design principles.

Every feature follows the same layered architecture:

Presentation

↓

Facade

↓

Store (Signals)

↓

Service

↓

Repository

↓

Mock Backend (MSW)

---

# Design Patterns

The project applies several enterprise design patterns:

- Feature-Based Architecture
- Atomic Design
- Repository Pattern
- Facade Pattern
- Adapter Pattern
- Dependency Injection
- Smart / Dumb Components
- Separation of Concerns

---

# State Management

State management is built using Angular Signals.

Key principles:

- Writable Signals remain private.
- Components consume Readonly Signals.
- Computed Signals derive UI state.
- Business logic lives inside Stores.
- Components communicate only through Facades.

---

# Mock Backend Simulation

The backend is fully simulated using Mock Service Worker (MSW).

Simulation includes:

- REST APIs
- Fake WebSocket
- Polling
- Network Latency
- Error Responses
- Retry Scenarios
- Offline Mode
- IndexedDB Cache

---

# Performance Optimizations

Implemented optimizations include:

- OnPush Change Detection
- Angular Signals
- Computed Signals
- Lazy Loading
- Deferred Views (@defer)
- Virtual Scroll
- NgOptimizedImage
- TrackBy Functions
- Shared Design Tokens
- Cached Search Results

---

# Accessibility

Accessibility considerations include:

- Keyboard Navigation
- Focus Management
- Accessible Components
- Semantic HTML
- Loading States
- Empty States
- Error States

---

# Testing

Testing Stack:

- Vitest
- Angular Testing Library

Current Status:

- 320+ Passing Tests
- Repository Tests
- Store Tests
- Facade Tests
- Service Tests
- Component Tests

---

# Project Structure

The application is organized using Feature-Based Architecture and Atomic Design.

Main folders include:

- app/core
- app/layout
- app/features
- app/shared
- app/ui
- app/state
- app/mock-api
- app/styles

---

# Documentation

Included project documentation:

- README.md
- DESIGN.md
- ARCHITECTURE.md
- API.md
- CONTRIBUTING.md
- PROJECT_SUMMARY.md
- HIRING_QUEST_COMPLIANCE_REPORT.md
- ENTERPRISE_AUDIT_REPORT.md
- PRODUCTION_READINESS_REPORT.md

---

# Engineering Goals

The project was built with the following priorities:

- Scalability
- Maintainability
- Reusability
- Performance
- Accessibility
- Testability
- Strong Typing
- Clean Architecture
- Enterprise Frontend Practices

---

# Current Status

| Area | Status |
|-------|--------|
| Architecture | ✅ Complete |
| UI/UX | ✅ Complete |
| Mock Backend | ✅ Complete |
| State Management | ✅ Complete |
| AI Features | ✅ Complete |
| Offline Support | ✅ Complete |
| Documentation | ✅ Complete |
| Testing | ✅ 320+ Passing Tests |

---

# Future Improvements

The following items are intentionally left for a production environment:

- JWT Authentication
- Role-Based Access Control (RBAC)
- Real WebSocket Integration
- End-to-End Testing (Playwright)
- CI/CD Pipeline
- Internationalization (i18n)
- Progressive Web App (PWA)
- Conflict Resolution UI
- Monitoring & Logging

---

# Final Notes

This project was developed as an engineering-focused frontend application rather than a UI prototype.

The primary objective was to demonstrate modern Angular architecture, scalable frontend design, maintainable code organization, and production-oriented engineering practices while fulfilling the Sahm Food Hiring Quest requirements.

The implementation emphasizes clean architecture, reusable components, scalable state management, responsive user experience, and high-performance rendering using modern Angular 21 capabilities.