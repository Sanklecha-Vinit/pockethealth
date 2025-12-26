# PocketHealth API Documentation

This document describes all backend API endpoints for the PocketHealth application.  
All routes return JSON responses.

---

# 🔐 Authentication (JWT)

### **1. Register**
**POST** `/api/auth_register.php`

**Request Body:**
```json
{
  "name": "Vinit",
  "email": "test@mail.com",
  "password": "123456"
}
