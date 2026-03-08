# 📱 Analisis Kebutuhan & Prompt TRAE.AI — Aplikasi Chat Real-Time

---

## 🔍 ANALISIS KEBUTUHAN APLIKASI

### 1. Arsitektur Sistem

```
┌─────────────────────────────────────────────────────┐
│                    CLIENT LAYER                      │
│         React Web App  ←→  Flutter Mobile App        │
└──────────────────────┬──────────────────────────────┘
                       │ WebSocket (Socket.io)
┌──────────────────────▼──────────────────────────────┐
│                   SERVER LAYER                       │
│             Node.js + Express + Socket.io            │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────┐
│                  DATABASE LAYER                      │
│         MongoDB (messages) + Redis (sessions)        │
└─────────────────────────────────────────────────────┘
```

### 2. Fitur Inti (Must Have)

| Fitur | Deskripsi | Prioritas |
|---|---|---|
| Autentikasi | Register / Login / Logout dengan JWT | 🔴 P1 |
| Chat 1-on-1 | Pesan langsung antar dua pengguna | 🔴 P1 |
| Group Chat | Buat / Kelola room chat | 🔴 P1 |
| Real-time Messaging | Socket.io emit & broadcast | 🔴 P1 |
| Status Online/Offline | Indikator kehadiran user | 🟡 P2 |
| Notifikasi Pesan | Toast & badge notifikasi | 🟡 P2 |
| Read Receipt | Tanda pesan dibaca (✓✓) | 🟡 P2 |
| Typing Indicator | Animasi "sedang mengetik..." | 🟡 P2 |
| Upload Media | Kirim gambar & file | 🟢 P3 |
| Emoji Picker | Panel emoji interaktif | 🟢 P3 |
| Search Pesan | Cari riwayat pesan | 🟢 P3 |
| Dark / Light Mode | Tema tampilan | 🟢 P3 |

### 3. Stack Teknologi

**Backend:**
- Node.js v20+ (LTS)
- Express.js — REST API
- Socket.io v4 — Real-time engine
- MongoDB + Mongoose — Penyimpanan pesan
- Redis — Session & presence management
- JWT — Autentikasi token
- bcrypt — Hash password
- Multer — Upload file
- dotenv — Environment variables
- cors — Cross-origin resource sharing

**Frontend (React Web):**
- React 18 + Vite
- Tailwind CSS v3
- Socket.io-client
- Zustand — State management
- React Router v6
- Axios — HTTP client
- react-emoji-picker
- date-fns — Format waktu

**Frontend (Flutter Mobile):**
- Flutter 3.x
- socket_io_client
- Provider / Riverpod
- Dio — HTTP client
- flutter_local_notifications
- cached_network_image

### 4. Kebutuhan WCAG (Web Content Accessibility Guidelines)

| Prinsip WCAG | Level | Implementasi |
|---|---|---|
| **Perceivable** | AA | Kontras warna minimum 4.5:1, alt text pada gambar, label ARIA pada ikon |
| **Operable** | AA | Navigasi keyboard penuh, focus indicator visible, skip navigation link |
| **Understandable** | AA | Error message yang jelas, label form eksplisit, bahasa konten jelas |
| **Robust** | AA | Semantic HTML5, role ARIA yang benar, kompatibel screen reader |

**WCAG Spesifik untuk Chat App:**
- `role="log"` pada area pesan dengan `aria-live="polite"`
- `aria-label` pada setiap tombol ikon (kirim, emoji, lampiran)
- Focus management saat membuka/menutup modal
- Pesan baru diumumkan ke screen reader tanpa gangguan
- Skip-to-content link di awal halaman
- Warna tidak menjadi satu-satunya penanda status (tambah ikon)

---

## 🚀 PROMPT UNTUK TRAE.AI

Salin seluruh teks di bawah ini dan paste ke TRAE.AI:

---

```
Build a full-stack real-time chat application from scratch with the following complete specifications.

## PROJECT OVERVIEW
Create a production-ready free chat application called "ChatFlow" with:
- Backend: Node.js + Express + Socket.io
- Frontend Web: React 18 + Vite + Tailwind CSS
- Frontend Mobile: Flutter 3
- Database: MongoDB + Redis

---

## BACKEND (Node.js + Socket.io)

### Project Structure
```
server/
├── src/
│   ├── config/
│   │   ├── db.js           # MongoDB connection
│   │   └── redis.js        # Redis connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── messageController.js
│   │   ├── roomController.js
│   │   └── userController.js
│   ├── middlewares/
│   │   ├── auth.js         # JWT middleware
│   │   ├── upload.js       # Multer config
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Message.js
│   │   └── Room.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── messages.js
│   │   ├── rooms.js
│   │   └── users.js
│   ├── socket/
│   │   ├── index.js        # Socket.io main handler
│   │   ├── chatEvents.js   # chat emit/on events
│   │   └── presenceEvents.js # online/offline tracking
│   └── utils/
│       ├── jwt.js
│       └── helpers.js
├── uploads/               # Media files
├── .env
├── package.json
└── server.js
```

### Models

**User model** fields: _id, username (unique), email (unique), password (hashed bcrypt), avatar (URL), bio, isOnline (Boolean), lastSeen (Date), createdAt

**Message model** fields: _id, sender (ref: User), room (ref: Room), content (String), type (enum: text/image/file), fileUrl, readBy ([{ user, readAt }]), isDeleted (Boolean), createdAt

**Room model** fields: _id, name, type (enum: direct/group), members ([ref: User]), admins ([ref: User]), avatar, lastMessage (ref: Message), createdAt

### REST API Endpoints

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me

GET    /api/users              # search users
GET    /api/users/:id
PATCH  /api/users/profile      # update profile

GET    /api/rooms              # get all rooms for user
POST   /api/rooms              # create room
GET    /api/rooms/:id/messages # paginated messages
POST   /api/rooms/direct       # create/get direct room
PATCH  /api/rooms/:id          # update room info

POST   /api/upload             # upload file/image
```

### Socket.io Events

**Client → Server:**
- `join_room` { roomId }
- `leave_room` { roomId }
- `send_message` { roomId, content, type }
- `typing_start` { roomId }
- `typing_stop` { roomId }
- `mark_read` { roomId, messageId }
- `user_disconnect`

**Server → Client:**
- `new_message` { message object }
- `user_typing` { userId, username, roomId }
- `user_stop_typing` { userId, roomId }
- `message_read` { messageId, readBy }
- `user_online` { userId }
- `user_offline` { userId, lastSeen }
- `room_updated` { room }
- `error` { message }

### Dependencies (package.json)
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "socket.io": "^4.7.2",
    "mongoose": "^8.0.0",
    "redis": "^4.6.10",
    "jsonwebtoken": "^9.0.2",
    "bcryptjs": "^2.4.3",
    "multer": "^1.4.5-lts.1",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express-validator": "^7.0.1",
    "morgan": "^1.10.0"
  }
}
```

---

## FRONTEND WEB (React + Vite + Tailwind CSS)

### Design Direction
Create a PREMIUM, modern chat UI with a dark-first aesthetic inspired by refined tech products. The visual identity should feel like a high-end communication tool:

**Color Palette (CSS Variables):**
```css
--bg-primary: #0f1117       /* deep navy-black */
--bg-secondary: #1a1d27     /* elevated surface */
--bg-tertiary: #242837      /* input/card surface */
--accent-primary: #6c63ff   /* violet-purple */
--accent-secondary: #4ecdc4 /* teal-mint */
--text-primary: #f0f2f8     /* off-white */
--text-secondary: #8b8fa8   /* muted */
--text-muted: #4a4d62       /* subtle */
--bubble-sent: #6c63ff      /* sent message bg */
--bubble-received: #242837  /* received message bg */
--online: #4ecdc4
--danger: #ff6b6b
--warning: #ffd93d
```

**Typography:**
- Display/Headings: "Syne" (Google Fonts) — geometric, futuristic
- Body/UI: "DM Sans" (Google Fonts) — clean, readable
- Monospace/Code: "JetBrains Mono"

**Visual Signature:**
- Subtle grain texture overlay on sidebar
- Glassmorphism on modals (backdrop-blur)
- Animated gradient on active room indicator
- Message bubbles with a slight border-radius asymmetry (sent: 20px 20px 4px 20px, received: 20px 20px 20px 4px)
- Micro-animations on all interactive elements
- Frosted glass navigation

### Project Structure
```
client/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── LoginForm.jsx
│   │   │   └── RegisterForm.jsx
│   │   ├── chat/
│   │   │   ├── ChatWindow.jsx
│   │   │   ├── MessageBubble.jsx
│   │   │   ├── MessageInput.jsx
│   │   │   ├── TypingIndicator.jsx
│   │   │   ├── MessageList.jsx
│   │   │   └── EmojiPicker.jsx
│   │   ├── sidebar/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── RoomList.jsx
│   │   │   ├── RoomItem.jsx
│   │   │   └── SearchUsers.jsx
│   │   ├── room/
│   │   │   ├── RoomHeader.jsx
│   │   │   ├── CreateRoomModal.jsx
│   │   │   └── RoomInfo.jsx
│   │   └── ui/
│   │       ├── Avatar.jsx       # with online indicator
│   │       ├── Badge.jsx
│   │       ├── Button.jsx
│   │       ├── Input.jsx
│   │       ├── Modal.jsx
│   │       ├── Toast.jsx
│   │       └── SkipToContent.jsx  # WCAG
│   ├── hooks/
│   │   ├── useSocket.js
│   │   ├── useChat.js
│   │   ├── useAuth.js
│   │   └── useTyping.js
│   ├── pages/
│   │   ├── AuthPage.jsx
│   │   └── ChatPage.jsx
│   ├── store/
│   │   ├── authStore.js    # Zustand
│   │   ├── chatStore.js
│   │   └── uiStore.js
│   ├── services/
│   │   ├── api.js          # Axios instance
│   │   ├── authService.js
│   │   └── roomService.js
│   ├── utils/
│   │   ├── formatTime.js
│   │   └── constants.js
│   ├── index.css           # Tailwind + custom vars
│   └── App.jsx
├── tailwind.config.js
├── vite.config.js
└── package.json
```

### Key Component Specifications

**ChatWindow.jsx:**
- Main area with message list (virtualized scroll)
- Scroll-to-bottom button with unread count badge
- Date separator between messages from different days
- `role="log"` `aria-live="polite"` `aria-label="Chat messages"` on message container
- Empty state illustration when no messages

**MessageBubble.jsx:**
- Sent vs received with distinct styling
- Timestamp on hover (tooltip)
- Read receipt icons (single ✓ = sent, double ✓✓ = read, teal = seen)
- Stagger animation on mount (slide-in + fade)
- Long-press / right-click context menu: Copy, Reply, Delete

**MessageInput.jsx:**
- Auto-resize textarea (1 to 6 lines max)
- Emoji picker button, attachment button, send button
- Keyboard: Enter to send, Shift+Enter for newline
- `aria-label` on all icon buttons
- Character limit indicator at 1000 chars
- Paste image to preview before send

**Sidebar.jsx:**
- User avatar with initials fallback + online dot
- Room list sorted by latest message
- Unread count badge per room
- Search rooms & users with debounce
- "New Chat" FAB button
- Settings icon → profile modal
- Responsive: collapses to bottom nav on mobile

**TypingIndicator.jsx:**
- Three animated bouncing dots
- "Username is typing..." text
- Auto-dismiss after 3 seconds of inactivity

### WCAG 2.1 AA Accessibility Requirements

Implement ALL of the following:

1. **Skip Navigation**: `<SkipToContent />` component as first focusable element linking to `#main-chat`

2. **ARIA Live Regions**:
   ```jsx
   <div role="log" aria-live="polite" aria-label="Chat messages" aria-atomic="false">
     {/* messages */}
   </div>
   <div aria-live="polite" aria-atomic="true" className="sr-only">
     {typingText} {/* "Alice is typing..." announced to screen readers */}
   </div>
   ```

3. **Focus Management**:
   - After sending a message, focus returns to input
   - Modal opens: focus trapped inside, closes on Escape
   - Modal closes: focus returns to trigger element

4. **Color Contrast**: All text must meet 4.5:1 ratio. Use the defined color palette only.

5. **Icon Buttons**: Every button with only an icon must have `aria-label`:
   ```jsx
   <button aria-label="Send message"><SendIcon /></button>
   <button aria-label="Open emoji picker"><EmojiIcon /></button>
   <button aria-label="Attach file"><AttachIcon /></button>
   ```

6. **Online Status**: Never use color alone:
   ```jsx
   <span className="online-dot" aria-label="Online" role="img" />
   ```

7. **Keyboard Navigation**: All interactive elements reachable and operable via keyboard Tab, Enter, Space, Escape, Arrow keys in lists.

8. **Form Labels**: All inputs have visible labels or `aria-label`:
   ```jsx
   <label htmlFor="message-input" className="sr-only">Type a message</label>
   <textarea id="message-input" ... />
   ```

9. **Error Announcements**: Form errors use `role="alert"` for immediate announcement.

10. **Reduced Motion**: Respect `prefers-reduced-motion`:
    ```css
    @media (prefers-reduced-motion: reduce) {
      * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
    }
    ```

### Tailwind Config Extensions
```js
// tailwind.config.js
module.exports = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'chat-bg': '#0f1117',
        'chat-surface': '#1a1d27',
        'chat-elevated': '#242837',
        'accent': '#6c63ff',
        'accent-teal': '#4ecdc4',
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'bounce-dot': 'bounceDot 1.4s infinite ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
      },
      keyframes: {
        bounceDot: {
          '0%, 80%, 100%': { transform: 'scale(0)', opacity: '0.3' },
          '40%': { transform: 'scale(1)', opacity: '1' },
        },
        slideUp: {
          from: { transform: 'translateY(8px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
    },
  },
}
```

---

## FLUTTER MOBILE APP

### Project Structure
```
flutter_app/
├── lib/
│   ├── core/
│   │   ├── constants/app_colors.dart
│   │   ├── constants/app_fonts.dart
│   │   ├── theme/app_theme.dart
│   │   └── utils/time_formatter.dart
│   ├── data/
│   │   ├── models/
│   │   │   ├── user_model.dart
│   │   │   ├── message_model.dart
│   │   │   └── room_model.dart
│   │   ├── repositories/
│   │   │   ├── auth_repository.dart
│   │   │   ├── chat_repository.dart
│   │   │   └── room_repository.dart
│   │   └── services/
│   │       ├── api_service.dart
│   │       ├── socket_service.dart
│   │       └── storage_service.dart
│   ├── presentation/
│   │   ├── screens/
│   │   │   ├── splash_screen.dart
│   │   │   ├── auth/login_screen.dart
│   │   │   ├── auth/register_screen.dart
│   │   │   ├── home/home_screen.dart
│   │   │   ├── chat/chat_screen.dart
│   │   │   └── profile/profile_screen.dart
│   │   ├── widgets/
│   │   │   ├── message_bubble.dart
│   │   │   ├── typing_indicator.dart
│   │   │   ├── avatar_widget.dart
│   │   │   ├── room_tile.dart
│   │   │   └── message_input.dart
│   │   └── providers/
│   │       ├── auth_provider.dart
│   │       ├── chat_provider.dart
│   │       └── socket_provider.dart
│   └── main.dart
├── pubspec.yaml
└── README.md
```

### Flutter Dependencies (pubspec.yaml)
```yaml
dependencies:
  flutter:
    sdk: flutter
  socket_io_client: ^2.0.3+1
  dio: ^5.3.3
  riverpod: ^2.4.9
  flutter_riverpod: ^2.4.9
  shared_preferences: ^2.2.2
  flutter_local_notifications: ^16.2.0
  cached_network_image: ^3.3.0
  image_picker: ^1.0.5
  file_picker: ^6.1.1
  intl: ^0.18.1
  flutter_emoji: ^2.4.0
  google_fonts: ^6.1.0
  shimmer: ^3.0.0
  flutter_slidable: ^3.0.1
```

### Flutter Accessibility (Semantics)
```dart
// Wrap interactive widgets
Semantics(
  label: 'Send message',
  button: true,
  child: IconButton(icon: Icon(Icons.send), onPressed: sendMessage),
)

// Message list with live region equivalent
Semantics(
  liveRegion: true,
  child: MessageList(),
)

// Online status with description
Semantics(
  label: 'Alice, Online',
  child: AvatarWithStatus(user: alice),
)
```

---

## ENVIRONMENT VARIABLES (.env)

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/chatflow

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Upload
MAX_FILE_SIZE=10mb
UPLOAD_PATH=./uploads

# Client URL (CORS)
CLIENT_URL=http://localhost:5173
```

---

## DOCKER COMPOSE (optional, for local dev)

```yaml
version: '3.8'
services:
  server:
    build: ./server
    ports: ["5000:5000"]
    env_file: ./server/.env
    depends_on: [mongodb, redis]

  client:
    build: ./client
    ports: ["5173:5173"]

  mongodb:
    image: mongo:7
    ports: ["27017:27017"]
    volumes: [mongo_data:/data/db]

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]

volumes:
  mongo_data:
```

---

## ADDITIONAL REQUIREMENTS

1. **README.md**: Include setup instructions for all three parts (server, React client, Flutter app)

2. **Error Handling**: Global error boundary in React, consistent error response format from API `{ success, message, data, error }`

3. **Security**: Rate limiting on auth endpoints, input sanitization, helmet.js for HTTP headers, HTTPS in production config

4. **Performance**: 
   - Virtualized message list (react-virtual or similar) for large chat histories
   - Message pagination (20 messages per page, load more on scroll up)
   - Debounced search (300ms)
   - Image lazy loading

5. **Responsive Design**: 
   - Desktop: 3-column layout (sidebar + chat + info panel)
   - Tablet: 2-column (sidebar collapsible)
   - Mobile: Single column with bottom nav

6. **Testing**: Add basic Jest tests for auth utilities and Socket.io event handlers

Start by creating the complete backend first, then the React frontend with full Tailwind styling, then the Flutter app. Make sure all WCAG requirements are implemented in the React frontend from the start, not as an afterthought.
```

---

## 📋 CARA PENGGUNAAN DI TRAE.AI

1. **Buka TRAE.AI** dan buat project baru
2. **Pilih mode**: "Full Stack Project" atau "New Chat"
3. **Salin prompt di atas** (bagian dalam blok kode terakhir)
4. **Paste ke TRAE.AI** dan kirim
5. Jika TRAE.AI meminta klarifikasi, jawab dengan:
   - Database preference: **MongoDB + Redis**
   - Auth method: **JWT**
   - Start with: **Backend first**

---

## 🗓️ ESTIMASI DEVELOPMENT ORDER

```
Week 1: Backend (Node.js + Socket.io + MongoDB)
Week 2: React Frontend (Auth + Chat UI + Tailwind)
Week 3: WCAG Implementation + Testing
Week 4: Flutter Mobile App
Week 5: Integration + Deployment
```

---

*Dibuat untuk TRAE.AI — ChatFlow Application v1.0*
