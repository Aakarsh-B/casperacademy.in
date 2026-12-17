# IELTS-style mock tests

Source for the mock tests at /ielts-mock-test (exam screen: `mock-exam.php`, `assets/js/mock-test.js`, `assets/css/mock-test.css`).

- `listening1.py`: Listening test 1 (questions, answers and the recording scripts). Shared by Academic and General Training Mock 1.
- `reading_ac1.py`, `reading_gt1.py`: Academic and General Training Reading.
- `writing1.py`: Writing tasks for both. Images are in `assets/img/mock/`.
- `assemble.py`: builds `content/mocks/academic-1.json` and `general-1.json`, and checks that every question 1–40 has an answer. Run `python3 assemble.py` after editing.
- `gen_audio.py`: makes the Listening MP3s in `assets/audio/mock/` with the free Kokoro voices (`pip install kokoro-onnx soundfile`, plus `kokoro-v1.0.onnx` and `voices-v1.0.bin` in `KOKORO_DIR`, and ffmpeg).

Everything is original content written for Casper Academy in the IELTS format. Do not copy text from Cambridge or other published tests.
A mock with `"free": false` in its JSON shows as "Casper students" on the landing page with an "Ask for access" button.
