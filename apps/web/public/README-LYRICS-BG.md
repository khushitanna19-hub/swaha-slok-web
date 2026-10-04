# Loop video for the Chant lyrics mini-screen

Place your looping background video here:

    apps/web/public/lyrics-bg.mp4

`LyricsScreen` renders `/lyrics-bg.mp4` as a looping background behind the
synced lyrics. Until that file exists, it falls back to an animated gradient
visual so the feature still works out of the box.

Suggestions:
- A subtle, slow ambient/meditation loop, 10–60s is plenty (it loops).
- Keep it muted (the audio is the shlok chant).
- Web-friendly: H.264/AAC in an .mp4, ideally < 10 MB.