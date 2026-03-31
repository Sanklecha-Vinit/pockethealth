<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=2,11,30&height=160&section=header&text=PocketHealth&fontSize=55&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Personal%20Wellness%20Tracking%20Application&descAlignY=58&descSize=18"/>

[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/Sanklecha-Vinit/pockethealth)
![Status](https://img.shields.io/badge/Status-Active-22C55E?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)
![Made With](https://img.shields.io/badge/Made%20With-❤️-FF6B6B?style=for-the-badge)

</div>

---

## 📌 Overview

**PocketHealth** is a full-stack personal wellness tracking application that helps users monitor their daily health habits across 5 key modules. Built with a secure PHP REST API backend, JWT authentication, and a clean JavaScript frontend connected to a MySQL database.

> 🔐 *Features stateless JWT (HS256) authentication — no session storage, fully scalable.*

---

## 🖼️ Screenshots

> *Screenshots coming soon!*

<!-- Uncomment and add your screenshots below -->
<!--
### 🔐 Login / Register
![Auth Page](screenshots/auth.png)

### 💧 Dashboard
![Dashboard](screenshots/dashboard.png)
-->

---

## ✨ Features

| Module | Description |
|--------|-------------|
| 💧 **Water Intake** | Track daily water consumption with goals |
| 🍽️ **Meals / Nutrition** | Log meals and monitor nutritional intake |
| 😴 **Sleep Monitoring** | Record sleep duration and quality |
| 😊 **Mood Tracking** | Daily mood logging with history |
| 🏃 **Activity Tracking** | Log daily physical activities |
| 🔐 **JWT Authentication** | Secure stateless login with HS256 tokens |
| 📡 **REST API** | Clean, documented API endpoints |
| 🗄️ **MySQL Database** | Relational schema with full SQL setup file |

---

## 🛠️ Tech Stack

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![PHP](https://img.shields.io/badge/PHP-777BB4?style=for-the-badge&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

---

## 📁 Project Structure

```
pockethealth/
├── index.html              # Frontend entry point
├── style.css               # Styling
├── app.js                  # Frontend logic & API calls
├── api/                    # PHP REST API
│   ├── auth/               # Register & login endpoints
│   ├── water/              # Water intake endpoints
│   ├── meals/              # Nutrition endpoints
│   ├── sleep/              # Sleep tracking endpoints
│   ├── mood/               # Mood endpoints
│   └── activity/           # Activity endpoints
├── pockethealth.sql        # Full MySQL database schema
├── API_DOCS.md             # Complete API documentation
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- PHP 7.4+
- MySQL 5.7+
- A local server (XAMPP / WAMP / MAMP)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Sanklecha-Vinit/pockethealth.git

# 2. Move to your server's root folder (e.g. htdocs for XAMPP)
cp -r pockethealth/ /xampp/htdocs/

# 3. Import the database
# Open phpMyAdmin → Create DB 'pockethealth' → Import pockethealth.sql

# 4. Open in browser
http://localhost/pockethealth/
```

---

## 📡 API Documentation

Full API documentation is available in [`API_DOCS.md`](./API_DOCS.md).

**Example endpoints:**
```
POST  /api/auth/register    → Register new user
POST  /api/auth/login       → Login & receive JWT token
GET   /api/water/           → Get water intake logs
POST  /api/water/           → Add water intake entry
GET   /api/sleep/           → Get sleep records
POST  /api/mood/            → Log mood entry
```

> All protected routes require `Authorization: Bearer <token>` header.

---

## 🔮 Roadmap

- [ ] 📊 Analytics dashboard with charts
- [ ] 🔔 Daily reminder notifications
- [ ] 📱 Progressive Web App (PWA) support
- [ ] ☁️ Cloud deployment
- [ ] 🤖 AI-based health insights

---

## 👨‍💻 Author

**Vinit Sanklecha**
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077B5?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/vinit-sanklecha-0a3b3b294/)
[![GitHub](https://img.shields.io/badge/GitHub-Follow-181717?style=flat-square&logo=github)](https://github.com/Sanklecha-Vinit)

---

## 📄 License

This project is licensed under the [MIT License](./LICENSE).

---

<div align="center">
<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=2,11,30&height=80&section=footer"/>
</div>
