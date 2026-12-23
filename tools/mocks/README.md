# IELTS-style mock tests

## Mock 1 (free)

Source for the mock tests at /ielts-mock-test (exam screen: `mock-exam.php`, `assets/js/mock-test.js`, `assets/css/mock-test.css`).

- `listening1.py`: Listening test 1 (questions, answers and the recording scripts). Shared by Academic and General Training Mock 1.
- `reading_ac1.py`, `reading_gt1.py`: Academic and General Training Reading.
- `writing1.py`: Writing tasks for both. Images are in `assets/img/mock/`.
- `assemble.py`: builds `content/mocks/academic-1.json` and `general-1.json`, and checks that every question 1–40 has an answer. Run `python3 assemble.py` after editing.
- `gen_audio.py`: makes the Listening MP3s in `assets/audio/mock/` with the free Kokoro voices (`pip install kokoro-onnx soundfile`, plus `kokoro-v1.0.onnx` and `voices-v1.0.bin` in `KOKORO_DIR`, and ffmpeg).

## Mock 2 onwards (students only, behind the passcode)

This repository is public, so these mocks are only committed **encrypted**: `assets/mocks/*.bin` (tests and recordings), `content/mocks-locked.json` (names and the passcode-wrapped key) and `private.enc` (the sources). `private/` holds the readable copies and is gitignored. Never commit it, and never write the passcode in the repository.

- `python3 lock.py unlock PASSCODE`: recreates `private/` in a fresh clone.
- `private/NN.txt`: the whole of mock NN (Listening, both Readings, both Writings) in the small markup that `parse.py` reads. `private/figures.py`: its maps and charts.
- `python3 check.py NN`: checks the answer keys, lengths and numbering.
- `KOKORO_DIR=... python3 gen_audio_private.py NN`: voices the four recordings (only the parts that changed).
- `python3 lock.py build`: checks, encrypts and lists every finished mock. Then commit `assets/mocks`, `content/mocks-locked.json` and `private.enc`.
- `python3 lock.py passcode NEW-CODE`: changes the passcode; every device is asked for the new one. Someone who kept the old code and an old copy of this repository could still open the old files; run `lock.py newkey` and `lock.py build` as well to re-encrypt everything that is live.

The passcode keeps the tests away from the public. It cannot stop a student who has it from passing it on, or from finding the answers with browser tools.

Everything is original content written for Casper Academy in the IELTS format. Do not copy text from Cambridge or other published tests.
Files in `content/mocks/` are embedded in the exam page in plain text, so only free mocks belong there.
