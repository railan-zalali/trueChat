## 1. Architecture design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend]
    C[User Mobile] --> D[Flutter App]
    B --> E[REST API]
    D --> E
    E --> F[Socket.io Server]
    F --> G[MongoDB]
    F --> H[Redis]
    E --> G
    E --> H

    subgraph "Frontend Layer"
        B
        D
    end

    subgraph "Backend Layer"
        E
        F
    end

    subgraph "Data Layer"
        G
        H
    end
```

## 2. Technology Description

- **Frontend Web**: React@18 + tailwindcss@3 + vite
- **Frontend Mobile**: Flutter 3.x
- **Backend**: Node.js@20 + Express.js + Socket.io@4
- **Database**: MongoDB (messages, users, rooms) + Redis (sessions, presence)
- **Initialization Tool**: vite-init (React), flutter create (Mobile)
- **Authentication**: JWT with bcrypt hashing
- **File Upload**: Multer dengan validasi ukuran dan tipe

## 3. Route definitions

| Route | Purpose |
|-------|---------|
| /login | Halaman autentikasi untuk login dan register |
| /chat | Halaman utama chat dengan sidebar dan message area |
| /profile | Halaman pengaturan profil user (opsional) |

## 4. API definitions

### 4.1 Authentication API

```
POST /api/auth/register
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| username | string | true | Nama pengguna unik |
| email | string | true | Email untuk login |
| password | string | true | Password minimal 6 karakter |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| success | boolean | Status registrasi |
| token | string | JWT token untuk autentikasi |
| user | object | Data user yang terdaftar |

Example:
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepass123"
}
```

```
POST /api/auth/login
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| email | string | true | Email terdaftar |
| password | string | true | Password akun |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| success | boolean | Status login |
| token | string | JWT token |
| user | object | Data user lengkap |

### 4.2 Chat API

```
GET /api/rooms
```

Headers: `Authorization: Bearer <token>`

Response: Array of room objects dengan last message dan unread count

```
POST /api/rooms/direct
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| userId | string | true | ID user target untuk direct chat |

```
GET /api/rooms/:id/messages
```

Query Parameters:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| page | number | Halaman pesan (default: 1) |
| limit | number | Jumlah pesan per halaman (default: 20) |

### 4.3 Socket.io Events

**Client → Server:**
- `join_room` - Bergabung ke room chat
- `send_message` - Mengirim pesan baru
- `typing_start` - Mulai mengetik
- `typing_stop` - Berhenti mengetik
- `mark_read` - Tandai pesan sudah dibaca

**Server → Client:**
- `new_message` - Pesan baru diterima
- `user_typing` - User sedang mengetik
- `user_online` - User status online
- `message_read` - Konfirmasi pesan dibaca

## 5. Server architecture diagram

```mermaid
graph TD
    A[Client Request] --> B[Express Router]
    B --> C[Middleware Layer]
    C --> D[Controller Layer]
    D --> E[Service Layer]
    E --> F[Repository Layer]
    F --> G[(MongoDB)]
    F --> H[(Redis)]
    
    C --> I[Socket.io Handler]
    I --> J[Event Processor]
    J --> E
    
    subgraph "HTTP Layer"
        B
        C
    end
    
    subgraph "Business Logic"
        D
        E
    end
    
    subgraph "Data Access"
        F
    end
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
    USER ||--o{ MESSAGE : sends
    USER ||--o{ ROOM_MEMBER : belongs
    ROOM ||--o{ ROOM_MEMBER : contains
    ROOM ||--o{ MESSAGE : contains
    MESSAGE ||--o{ READ_RECEIPT : has

    USER {
        string _id PK
        string username UK
        string email UK
        string password_hash
        string avatar
        string bio
        boolean isOnline
        date lastSeen
        date createdAt
    }
    
    ROOM {
        string _id PK
        string name
        string type "direct/group"
        string avatar
        string lastMessage
        date createdAt
    }
    
    ROOM_MEMBER {
        string user_id FK
        string room_id FK
        boolean isAdmin
        date joinedAt
    }
    
    MESSAGE {
        string _id PK
        string sender_id FK
        string room_id FK
        string content
        string type "text/image/file"
        string fileUrl
        boolean isDeleted
        date createdAt
    }
    
    READ_RECEIPT {
        string message_id FK
        string user_id FK
        date readAt
    }
```

### 6.2 Data Definition Language

**User Table (users)**
```javascript
// MongoDB Schema - User Model
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true },
  avatar: { type: String, default: null },
  bio: { type: String, default: '' },
  isOnline: { type: Boolean, default: false },
  lastSeen: { type: Date, default: Date.now },
  refreshTokens: [{ token: String, createdAt: { type: Date, default: Date.now } }]
}, { timestamps: true });

// Indexes
userSchema.index({ isOnline: 1, lastSeen: -1 });
```

**Room Table (rooms)**
```javascript
// MongoDB Schema - Room Model
const roomSchema = new mongoose.Schema({
  name: { type: String, required: function() { return this.type === 'group' } },
  type: { type: String, enum: ['direct', 'group'], required: true },
  avatar: { type: String, default: null },
  members: [{ 
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isAdmin: { type: Boolean, default: false },
    joinedAt: { type: Date, default: Date.now }
  }],
  lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' }
}, { timestamps: true });

// Indexes
roomSchema.index({ 'members.user': 1 });
roomSchema.index({ type: 1, 'members.user': 1 });
```

**Message Table (messages)**
```javascript
// MongoDB Schema - Message Model
const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
  content: { type: String, required: function() { return this.type === 'text' } },
  type: { type: String, enum: ['text', 'image', 'file'], default: 'text' },
  fileUrl: { type: String, default: null },
  fileName: { type: String, default: null },
  fileSize: { type: Number, default: null },
  readBy: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    readAt: { type: Date, default: Date.now }
  }],
  isDeleted: { type: Boolean, default: false },
  editedAt: { type: Date, default: null },
  replyTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Message', default: null }
}, { timestamps: true });

// Indexes
messageSchema.index({ room: 1, createdAt: -1 });
messageSchema.index({ sender: 1, createdAt: -1 });
```

**Redis Key Patterns**
```
// User Presence
user:{userId}:online → boolean
user:{userId}:lastSeen → timestamp

// Socket Connections
socket:{socketId}:user → userId
user:{userId}:sockets → set of socketIds

// Typing Indicators
room:{roomId}:typing → set of userIds

// Rate Limiting
rl:{endpoint}:{userId} → request count
```

## 7. Security Considerations

- **JWT Token**: 7-day expiration dengan refresh token mechanism
- **Password Hashing**: bcrypt dengan salt rounds 12
- **Rate Limiting**: 100 requests per 15 menit per user
- **CORS**: Whitelist domain tertentu saja
- **Input Validation**: Express-validator untuk semua input
- **File Upload**: Validasi tipe file dan ukuran maksimal 10MB
- **Socket.io**: Authentication dengan JWT token pada koneksi

## 8. Performance Optimization

- **Message Pagination**: 20 pesan per halaman dengan infinite scroll
- **Virtual Scrolling**: Untuk message list dengan ribuan pesan
- **Debounced Search**: 300ms delay untuk search operations
- **Image Lazy Loading**: Load gambar saat masuk viewport
- **Redis Caching**: Cache user presence dan room data
- **Database Indexing**: Index pada field yang sering diquery
- **Connection Pooling**: MongoDB connection pool dengan optimal size