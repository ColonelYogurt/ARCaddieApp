# Wi-Fi Direct Video Transfer Testing Guide

## Overview
This guide explains how to test the automatic video transfer system where a device (simulated by a PC) automatically sends videos to the mobile app over a local Wi-Fi network.

## System Architecture
- **Device (PC)**: Acts as the video source device
  - Runs an HTTP server to serve video files
  - Runs a WebSocket server to notify the app when a video is available
- **App (Phone)**: Receives notifications and automatically downloads/plays videos
  - Connects to WebSocket to listen for video notifications
  - Downloads video via HTTP when notified
  - Automatically opens video player when download completes

## Prerequisites

### On PC:
1. Node.js installed (v18+ recommended)
2. Python installed (or use npx http-server)
3. Video file to test with (e.g., `D:\Shared Videos\20251030_074538.mp4`)
4. Windows Firewall configured to allow Node.js and Python (or allow when prompted)

### On Phone:
1. App installed and running (via Expo Go or build)
2. Phone connected to same Wi-Fi network as PC
3. Phone has sufficient storage for test video

## Step-by-Step Testing Instructions

### Part 1: Setup Test Environment on PC

#### 1.1 Create Test Directory and Copy Video
```powershell
# Create directory
mkdir D:\ShareTest
cd D:\ShareTest

# Copy your test video here
copy "D:\Shared Videos\20251030_074538.mp4" D:\ShareTest\
```

#### 1.2 Initialize Node.js Project for WebSocket Server
```powershell
cd D:\ShareTest
npm init -y
npm install ws
```

#### 1.3 Create WebSocket Server Script
Create file `sender.cjs` in `D:\ShareTest\`:
```javascript
const { WebSocketServer } = require('ws');

const wss = new WebSocketServer({ host: '0.0.0.0', port: 8081 });

wss.on('listening', () => {
  console.log('WebSocket server listening on ws://0.0.0.0:8081');
  console.log('Ready to send video notifications to connected apps');
});

wss.on('connection', (ws, req) => {
  const clientIp = req.socket.remoteAddress;
  console.log(`App connected from ${clientIp}`);
  
  // Send video notification immediately upon connection
  // Update the URL to match your PC's IP address
  ws.send(JSON.stringify({
    url: 'http://192.168.60.88:8000/20251030_074538.mp4',
    title: '20251030_074538.mp4'
  }));
  
  ws.on('close', () => {
    console.log(`Client ${clientIp} disconnected`);
  });
  
  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});
```

**Important**: Update the IP address in `sender.cjs` to match your PC's Wi-Fi IP address (see section 1.5).

### Part 2: Start Servers on PC

#### 2.1 Find Your PC's IP Address
```powershell
ipconfig
```
Look for "Wireless LAN adapter Wi-Fi" section. Note the IPv4 Address (e.g., `192.168.60.88`).

#### 2.2 Start HTTP File Server
In **Terminal 1**:
```powershell
cd D:\ShareTest
# Option A: Using Python
python -m http.server 8000

# Option B: Using Node.js http-server
npx http-server -p 8000
```
You should see output like:
```
Starting up http-server, serving ./
Available on:
  http://192.168.60.88:8000
```

**Keep this terminal open.**

#### 2.3 Start WebSocket Server
In **Terminal 2** (new PowerShell/Command Prompt window):
```powershell
cd D:\ShareTest
node sender.cjs
```
You should see:
```
WebSocket server listening on ws://0.0.0.0:8081
Ready to send video notifications to connected apps
```

**Keep this terminal open.**

### Part 3: Configure and Test on Phone

#### 3.1 Ensure Phone is on Same Wi-Fi
- Open phone Settings → Wi-Fi
- Confirm phone is connected to the same network as PC
- Note: Phone must be on same network, NOT on mobile data

#### 3.2 Open App on Phone
- Launch the Vynce Golf app
- Navigate to: **Account** tab → **Import from Device (HTTP)**

#### 3.3 Connect to WebSocket (Auto-Receive Mode)
1. In the "Auto receive (WebSocket)" section:
   - Enter WebSocket URL: `ws://192.168.60.88:8081`
   - **Important**: Replace `192.168.60.88` with your PC's actual IP address from step 2.1
2. Tap **"Listen for file notice"** button
3. App status should change to:
   - "Connecting to device..." → "Connected. Waiting for file notice..."

#### 3.4 Trigger Video Transfer
The WebSocket server is configured to automatically send a video notification as soon as the app connects. You should see:
- In Terminal 2 (WebSocket server): `App connected from <phone-ip>`
- In app: Status changes to "Starting download..." → Progress bar shows download percentage

#### 3.5 Expected Behavior
1. **Automatic Download**: App automatically starts downloading when notification is received
2. **Progress Display**: Progress bar shows download percentage (0-100%)
3. **Automatic Playback**: When download completes:
   - Status shows "Saved to: <file-path>"
   - App automatically navigates to Video Player screen
   - Video begins playing automatically

#### 3.6 Verify Video Playback
- Video player should display with video controls
- Video should be playing automatically
- Test controls:
  - Pause/Play button works
  - Native video controls accessible
  - Back button returns to Import screen

### Part 4: Manual Download Testing (Alternative)

If you want to test manual download without WebSocket:

1. In app, use "File URL" field (not WebSocket section)
2. Enter: `http://192.168.60.88:8000/20251030_074538.mp4`
   - Replace IP with your PC's IP
3. Tap **"Download"** button
4. Same behavior as auto-receive (download → auto-play)

## Testing Checklist

- [ ] PC HTTP server running and accessible
- [ ] PC WebSocket server running and listening
- [ ] Phone on same Wi-Fi network as PC
- [ ] App can connect to WebSocket (status shows "Connected")
- [ ] Video notification received by app
- [ ] Download starts automatically
- [ ] Progress bar updates during download
- [ ] Download completes successfully
- [ ] Video player opens automatically
- [ ] Video plays without errors
- [ ] Video controls (play/pause) work correctly

## Troubleshooting

### Issue: "Remote update request not successful" error in Expo Go
**Solution**:
- Force stop Expo Go on phone, clear cache
- Restart Expo dev server with `npm run start -- --clear`
- Use Tunnel mode (press `t` in Expo CLI) or use USB/ADB (`npm run android`)

### Issue: WebSocket connection fails
**Possible Causes**:
- Wrong IP address in WebSocket URL
- Firewall blocking port 8081
- Phone not on same Wi-Fi network
- WebSocket server not running

**Solutions**:
1. Verify PC IP: Run `ipconfig` and use Wi-Fi adapter IPv4 address
2. Check firewall: Allow Node.js through Windows Firewall when prompted
3. Verify network: Ensure phone Wi-Fi is same as PC (not mobile data)
4. Check server: Look at Terminal 2 - should show "listening on ws://..."

### Issue: HTTP download fails
**Possible Causes**:
- HTTP server not running
- Wrong IP address
- Firewall blocking port 8000
- Video file not in D:\ShareTest directory

**Solutions**:
1. Check Terminal 1 - HTTP server should be running
2. Verify file exists: `dir D:\ShareTest\*.mp4`
3. Test in browser: Open `http://192.168.60.88:8000` on phone browser - should show file list
4. Allow Python/Node through firewall

### Issue: Download starts but fails midway
**Possible Causes**:
- Network interruption
- Large file size (timeout)
- Phone storage full
- Server disconnected

**Solutions**:
1. Keep phone awake during download
2. Check phone storage space
3. Ensure both servers stay running
4. Retry download

### Issue: Video doesn't play after download
**Possible Causes**:
- File corrupted during download
- Video format not supported
- expo-av not properly installed

**Solutions**:
1. Check download status - should show "Saved to: ..."
2. Verify file format (MP4 is recommended)
3. Reinstall expo-av: `npx expo install expo-av`
4. Clear app cache and retry

### Issue: Can't see video file in HTTP server
**Test HTTP server directly**:
1. On phone browser, navigate to: `http://192.168.60.88:8000`
2. Should see directory listing with video file
3. If not, verify file is in `D:\ShareTest` directory

## Network Configuration

### Finding Your PC's IP Address
Run `ipconfig` and look for:
```
Wireless LAN adapter Wi-Fi:
   IPv4 Address. . . . . . . . . : 192.168.60.88  <-- Use this
   Subnet Mask . . . . . . . . . : 255.255.255.0
```

### Port Configuration
- **Port 8000**: HTTP file server (serves video files)
- **Port 8081**: WebSocket server (sends notifications)
- Ensure both ports are allowed through Windows Firewall

### Testing Server Accessibility
Before testing in app, verify servers are accessible:

**Test HTTP Server**:
- On phone browser: `http://<PC_IP>:8000`
- Should show directory listing

**Test WebSocket** (optional):
- Use online WebSocket client: `https://www.websocket.org/echo.html`
- Connect to: `ws://<PC_IP>:8081`
- Should connect successfully

## Advanced Testing

### Test Multiple Videos
1. Add multiple videos to `D:\ShareTest`
2. Modify `sender.cjs` to send different video URLs
3. Disconnect and reconnect WebSocket to receive new video

### Test Large Files
1. Use a large video file (500MB+)
2. Monitor download progress
3. Verify app handles large files correctly
4. Check download speed/performance

### Test Network Interruption
1. Start download
2. Temporarily disconnect Wi-Fi mid-download
3. Reconnect Wi-Fi
4. Verify app handles gracefully (may need retry)

## Success Criteria

The test is successful when:
1. ✅ App connects to WebSocket server
2. ✅ App receives video notification automatically
3. ✅ Video downloads automatically without user intervention
4. ✅ Download progress is displayed
5. ✅ Video player opens automatically upon completion
6. ✅ Video plays correctly with all controls working

## Next Steps for Production

For actual device implementation:
1. Replace PC WebSocket/HTTP servers with embedded device firmware
2. Implement mDNS/Bonjour for automatic device discovery
3. Add device pairing/authentication
4. Implement proper error handling and retry logic
5. Add support for multiple simultaneous transfers
6. Implement resume capability for interrupted downloads

