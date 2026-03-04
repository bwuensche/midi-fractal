# Midi-Fractal Social Features Guide

Midi-Fractal includes a suite of social and sharing features: publish compositions to a public gallery, fork and remix others' work, share compositions via URL, collaborate in real-time jam sessions, and capture video moments of the fractal visualization.

---

## API Server Setup

Several social features require the API server to be running. The API server provides REST endpoints for the gallery and WebSocket relay for jam sessions.

```bash
npm run dev:api    # Starts the API server on port 3001
```

The server uses file-based storage in the `./data/` directory. No database setup is required.

**Features requiring the API server:**
- Publishing to the gallery
- Gallery browsing and loading
- Composition forking
- Jam sessions

**Features that work without the API server:**
- Shareable links (URL-based compression)
- Moment capture (local video recording)
- Video export (local rendering)

---

## Shareable Links

Share a composition with anyone via a compressed URL.

**How to share:**

1. Click the **share button** (link/chain icon) in the viewer controls bar
2. The composition is compressed (deflate + base64url encoding) and appended to the URL as a `?c=` parameter
3. Copy the generated URL and send it to anyone

**How it works:**
- Non-essential data is stripped (undo history, etc.) to minimize URL size
- The composition JSON is deflated with pako and encoded as base64url
- If the resulting URL exceeds ~8000 characters (browser safe limit), a JSON copy fallback is provided instead
- Recipients opening the URL automatically load the composition in the viewer (`#/viewer`), regardless of which page the sharer was on

**What is preserved in shared links:**
- All metadata (title, tempo, key, time signature)
- All tracks with their notes (pitch, timing, duration, velocity, articulation)
- Sections, visualization mode, blueprint, camera path, and automation
- Visual theme and mode overrides

---

## Publishing to Gallery

Upload your composition to the public gallery for others to discover.

**How to publish:**

1. Click the **publish button** (upload icon) in the viewer controls bar
2. Optionally enter your author name when prompted
3. The composition is sent to the API server and stored

When publishing, a fractal thumbnail (320x180 JPEG) is automatically generated from the current fractal visualization state. This thumbnail appears as the card header in the gallery, creating a visual mosaic of fractal art.

Published compositions appear in the gallery with their fractal thumbnail, title, author, genre, tempo, and track count.

**Requirements:**
- The API server must be running on port 3001
- The composition should have a title set in the metadata

---

## Gallery

Browse, play, and fork published compositions.

**Accessing the gallery:** Navigate to `#/gallery` or click the **Gallery** button in the viewer controls bar.

### Layout

The gallery is a full-page view with a header, search bar, and a responsive grid of composition cards. While compositions are loading, shimmer placeholder cards are displayed instead of a blank grid.

### Search

A search bar at the top right filters compositions by name. Search is debounced (300ms delay) to avoid excessive API calls.

### Composition Cards

Each card in the grid shows:

| Field | Description |
|-------|-------------|
| Fractal thumbnail | 320x180 fractal image captured at publish time. Gradient placeholder if no thumbnail |
| Title | Composition name (or "Untitled" if none) |
| Author | Creator's name (or "Anonymous") |
| Genre | Genre badge (if set in the composition) |
| Tempo | BPM display |
| Track count | Number of tracks in the composition |
| Published date | Relative date (Today, Yesterday, X days ago, etc.) |
| Fork lineage | If forked, shows "Forked from {original title}" with generation count |

### Card Actions

| Button | Action |
|--------|--------|
| **Play** | Load the composition and navigate to the viewer for playback |
| **Fork** | Create a copy with provenance tracking and open it in the editor (see Forking below) |

### Emotional Reactions

Each card includes 5 reaction pills below the action buttons:

| Reaction | Emotion | Icon |
|----------|---------|------|
| Heart | Yearning | Red heart |
| Sparkles | Triumphant | Sparkle stars |
| Wave | Melancholy | Ocean wave |
| Fire | Building | Flame |
| Leaf | Serene | Plant leaf |

Click a reaction to toggle it on/off. Active reactions glow with a gold highlight. Reactions are session-local (not persisted to the server).

### Pagination

The gallery loads 20 compositions at a time. If more exist, a **Load More** button appears at the bottom to fetch the next page.

### Status Bar

A status line below the header shows the current state:
- "Loading..." during fetch
- "Showing X of Y compositions" after successful load
- "Failed to load gallery. Is the API server running?" on connection error

---

## Composition Forking

Forking creates a deep clone of a gallery composition with provenance tracking.

**What happens when you fork:**
1. The API server creates a complete copy of the composition
2. The title becomes "Fork of {original title}"
3. Provenance metadata is attached:
   - `originalId` -- ID of the source composition
   - `originalTitle` -- Title of the source composition
   - `originalAuthor` -- Author of the source
   - `forkDate` -- When the fork was created
   - `generation` -- Fork depth counter (original = 0, first fork = 1, fork of fork = 2, etc.)
4. The forked composition opens in the editor for modification

**Fork lineage display:** Forked compositions show their provenance in both the gallery card and the composition metadata. Generation tracking allows you to see how many times a composition has been remixed.

---

## Jam Sessions

Collaborate with up to 4 musicians in real-time on the same composition.

### Starting a Jam

1. Click the **Jam** button in the viewer controls bar (a blue badge shows the participant count when in an active session)
2. A modal appears with two tabs: **Start a Jam** and **Join a Jam**
3. To start:
   - Enter your name
   - Click **Create Session**
   - A session code is generated (e.g. "ABC123") -- share this with collaborators
4. To join:
   - Enter your name
   - Enter the session code shared by the host
   - Click **Join Session**

### Joining via Invite Link

Share an invite link with collaborators: `https://yoursite.com/?jam=ABC123`. When someone opens this URL, the join modal opens automatically with the session code pre-filled -- they just need to enter their name and click Join.

### Session Panel

Once in a session, a sidebar panel slides in from the right side of the screen.

**Panel sections:**

| Section | Description |
|---------|-------------|
| Header | "Jam Session" title with a close button to collapse the panel |
| Session Code Card | Large monospace session code with a dedicated **Copy** button (shows "Copied!" feedback). A **Copy Invite Link** button generates a full URL with `?jam=SESSION_CODE` |
| Playback Indicator | Shows "Playing", "Paused", or "Stopped" status so all participants can see the shared transport state |
| Participants | List of connected users, each with a colored dot indicator. Your name shows "(you)". The host (first participant) gets a "HOST" badge visible to everyone |
| Chat | Scrollable message area with colored names. Type a message and press Enter or click the send button |
| Leave | "Leave Session" button with a 3-second undo window to prevent accidental disconnection |

On mobile viewports (< 600px), the sidebar displays as a full-width overlay. A connecting spinner is shown during the WebSocket handshake before the session is established.

### Track Locking

Track locking prevents simultaneous edits to the same track.

| Concept | Description |
|---------|-------------|
| Locking | When you start editing a track, it becomes locked to you |
| Lock indicator | Locked tracks show a colored left border, lock icon, and locker's name in the mixer panel. Controls (mute, volume) are disabled for tracks locked by others |
| Unlocking | Releasing a track makes it available for others |
| Auto-unlock | When a participant disconnects, all their locked tracks are automatically unlocked |

### Transport Control

The session host controls playback for all participants:
- Play, pause, and stop commands from the host are broadcast to all connected clients
- Transport commands include: `play`, `pause`, `stop`

### Chat

- Type messages in the input field at the bottom of the jam panel
- Press **Enter** to send, or click the send button
- Messages show the sender's name (colored to match their participant dot) followed by the message text
- Error messages appear in red italic text
- Maximum message length: 500 characters
- The chat area auto-scrolls to the latest message

### Connection

- Jam sessions use WebSocket connections through the API server (`ws://localhost:3001/ws/jam`)
- If the connection drops, a toast notification appears: "Connection lost, reconnecting..." followed by "Reconnected to jam session" on recovery
- Pending create/join operations are queued and executed when the connection opens

### Limitations

- Maximum 4 participants per session
- Requires the API server to be running
- Session state is not persisted -- if the server restarts, active sessions are lost

---

## Moment Capture

Capture short video clips of the fractal visualization as it responds to your music.

### How It Works

Moment Capture maintains a rolling 15-second video buffer using the browser's MediaRecorder API. The fractal canvas is continuously recorded at 30 fps while capture is active, and old data is automatically trimmed.

### Controls

Two buttons appear in the viewer controls bar:

| Button | Description |
|--------|-------------|
| **REC** (toggle) | Start or stop the recording buffer. When active, the button turns red and the recording dot pulses |
| **Save** (download icon) | Download the current buffer as a video file. Shows the current buffer duration (e.g. "Save 12s") |

### Usage

1. Click **REC** to start the rolling buffer
2. Play your composition and watch the fractal visualization
3. When you see something worth keeping, click **Save**
4. A video file is downloaded (WebM or MP4 depending on browser support)

### Details

| Aspect | Value |
|--------|-------|
| Buffer duration | 15 seconds (rolling, oldest data is trimmed) |
| Frame rate | 30 fps |
| Chunk interval | 1 second (granular buffer management) |
| Video bitrate | 5 Mbps |
| Preferred format | VP9 WebM, fallback to VP8 WebM or MP4 |
| File naming | `fractal-moment-YYYY-MM-DDTHH-MM-SS.webm` |

The Save button is enabled whenever recorded chunks exist in the buffer, regardless of whether capture is still active. You can stop recording and then save. The duration label updates every second to show the current buffer length.

### OBS Mode

Both the REC and Save buttons are hidden in OBS mode (`?obs` query parameter) to keep the overlay clean for streaming.

---

## Tips

- **Share via URL** for small compositions -- the compressed link preserves the full composition state
- **Publish to the gallery** to let others discover and fork your work
- **Fork before modifying** -- forking creates a separate copy, so the original remains untouched
- **Use jam sessions for live collaboration** -- share the session code with up to 3 friends for real-time co-creation
- **Click the session code** in the jam panel to copy it to clipboard
- **Moment capture for social sharing** -- capture 15-second clips of your favorite fractal moments to share as video
- **Start the API server** (`npm run dev:api`) before using gallery, publishing, forking, or jam features

---

## See Also

- **[Interactive Features Guide](interactive-guide.md)** -- gravity well, conductor wand, beat stomp, freeze frame, constellation and EQ landscape modes, instrument explorer, instrument cards, sound stickers, gallery thumbnails
- **[Viewer Guide](viewer-guide.md)** -- visual controls, vibe presets, screenshot export, mixer, and audio-reactive effects
- **[Editor Guide](editor-guide.md)** -- full DAW-like composition editor with piano roll, generation tools, and story arc builder
- **[Playground Guide](playground-guide.md)** -- step-sequencer loop creation with fractal background
- **[Settings & Accessibility Guide](settings-guide.md)** -- keyboard shortcuts, touch gestures, FPS monitor, help system, guided tour, responsive layout, accessibility
