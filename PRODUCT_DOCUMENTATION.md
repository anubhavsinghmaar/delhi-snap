# SnapDelhi Product Documentation
**Version:** 1.0.0  
**Status:** Live / Beta  
**Last Updated:** December 1, 2025  

---

## 1. Executive Summary
**SnapDelhi** is a specialized, AI-driven itinerary planner designed specifically for photographers, visual storytellers, and content creators visiting Delhi. Unlike generic travel planners that focus solely on logistics, SnapDelhi prioritizes **lighting conditions** (Golden Hour, Blue Hour), **visual aesthetics**, and **historical context** to ensure users capture the perfect shot.

By leveraging advanced AI models (Gemini 2.5 Flash & Perplexity Sonar), SnapDelhi transforms a simple location and date input into a comprehensive "Snap Plan"—a tactical guide for photographers.

---

## 2. Problem Statement
Photographers and creators face unique challenges that standard travel apps fail to address:
*   **Lighting Uncertainty:** "Will the light be harsh or soft at Humayun's Tomb at 2 PM?"
*   **Crowd Management:** "How do I get a clean shot of India Gate without hundreds of tourists?"
*   **Contextual Blindness:** "What is the visual story behind this monument?"
*   **Scattered Information:** Users currently juggle weather apps, sun-tracker apps, and travel blogs to plan a single shoot.

**SnapDelhi solves this by centralizing all photographic intelligence into one seamless interface.**

---

## 3. Product Vision & Principles
**Vision:** To become the essential digital companion for every creator exploring Delhi, bridging the gap between logistical planning and creative execution.

**Core Principles:**
1.  **Photographer-First:** Every feature, from weather to tips, is framed through the lens of a camera.
2.  **Aesthetic Excellence:** The product itself must be beautiful to inspire beauty. (Evident in our "Floating Lines" background and Glassmorphism UI).
3.  **Speed & Simplicity:** Complex data (sun angles, weather, history) delivered instantly in a digestible format.

---

## 4. Core Features & Functionality

### 4.1 AI-Powered "Snap Plan" Engine
The heart of the product. It ingests a location and date to generate:
*   **Golden/Blue Hour Timing:** Precise calculations for the best natural light.
*   **Composition Tips:** AI-suggested angles and framing advice specific to the location.
*   **Gear Recommendations:** Lens choices (Wide vs. Telephoto) based on the monument's scale.

### 4.2 Real-Time Environmental Intelligence
*   **Live Weather Integration:** Current conditions (Clear, Haze, Clouds) to help plan for mood.
*   **Crowd Prediction:** (AI-Inferred) Estimates on footfall based on time and day.

### 4.3 Immersive User Experience
*   **Interactive "Floating Lines" Background:** A WebGL-powered (Three.js) ambient background that reacts to mouse movement, creating a sense of flow and creativity without distracting from the content.
*   **Glassmorphism UI:** A modern, semi-transparent card interface that ensures readability while maintaining visual immersion.
*   **Rotating Text Animation:** Dynamic headers that cycle through value propositions (e.g., "A photographer-first planner for... Memories/Stories").

---

## 5. User Journey
1.  **Discovery:** User lands on the homepage, greeted by the soothing, interactive background and dynamic text.
2.  **Intent:** User enters a specific location (e.g., "Lodhi Art District") and selects a target date.
3.  **Processing:**
    *   The system queries **Perplexity Sonar** for real-time facts and citations.
    *   It simultaneously queries **Gemini 2.5 Flash** to synthesize a creative itinerary.
4.  **Revelation:** The "Snap Plan" card appears, presenting:
    *   Weather & Sun Data.
    *   Historical Context.
    *   Specific Photography Tips.
    *   A generated itinerary timeline.

---

## 6. Technical Architecture

### Frontend
*   **Core:** Vanilla JavaScript (ES6+), HTML5, CSS3.
*   **Rendering Engine:** **Three.js** for the "Floating Lines" WebGL background (migrated from OGL for better performance and feature set).
*   **Styling:** Custom CSS with CSS Variables for theming and Glassmorphism effects (`backdrop-filter`).

### AI & Data Layer
*   **Orchestrator:** Client-side API handling.
*   **Primary Intelligence:** **Google Gemini 2.5 Flash** (via API) for creative synthesis and reasoning.
*   **Real-Time Knowledge:** **Perplexity Sonar** (via API) for up-to-date information and source citations.
*   **External APIs:**
    *   *OpenMeteo:* For weather data.
    *   *Sunrise-Sunset.org:* For solar phase data.

---

## 7. Future Roadmap (Q1-Q2 2026)

| Priority | Feature | Description |
| :--- | :--- | :--- |
| **P0** | **Map Visualization** | Integrate Google Maps/Mapbox to show photo spots on an interactive map. |
| **P1** | **User Accounts** | Allow users to save "Snap Plans" and build a library of future shoots. |
| **P1** | **Community Gallery** | A feed where users can upload photos taken using SnapDelhi plans. |
| **P2** | **Mobile App** | PWA or Native wrapper for better on-the-go usage. |
| **P2** | **Lens Simulation** | AR feature to visualize focal lengths before arriving. |

---

**Prepared by:** Anubhav (AI Agent)  
**Role:** Lead Product Engineer & PM  
