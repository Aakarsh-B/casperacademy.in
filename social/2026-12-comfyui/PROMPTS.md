# ComfyUI prompts: Casper Academy, 2 posts

Run these from a Claude Code session on the Mac (comfyui-local skill), in the project folder.
`generate.py` makes 1024x1024; the overlay script crops it to 1080x1350, trimming the left and right edges, so keep the subject centred.

```bash
python3 ~/ComfyUI/generate.py "Cozy home study desk at night in a Kerala home. An open laptop glows softly in the upper middle of the frame, beside a notebook with handwritten English notes, a steel cup of chai and a warm brass desk lamp. Deep indigo and navy tones with soft pink highlights. Shallow depth of field, cinematic editorial photography, 35mm lens, calm and quiet mood. The lower half of the frame is a dark, uncluttered wooden desk surface. No people, no hands, no readable text, no logos."
cp "$(ls -t ~/ComfyUI/output/*.png | head -1)" social/2026-12-comfyui/raw/01-raw.png

python3 ~/ComfyUI/generate.py "Top-down flat lay photograph of a closed navy passport resting on a boarding pass that lies face down so only its plain blank white back shows, with a blush pink luggage tag beside them, on deep navy linen. The objects sit in the lower middle of the frame; the top third is empty navy linen. Soft window light from the left, editorial travel photography, sharp focus. No writing, no letters, no numbers anywhere except the word PASSPORT, no faces, no hands, no logos."
cp "$(ls -t ~/ComfyUI/output/*.png | head -1)" social/2026-12-comfyui/raw/02-raw.png

node tools/instagram/overlay-comfy.js
```

Finished posts land in `social/2026-12-comfyui/01-study-from-home.png` and `02-band-to-boarding.png`.
If generated text or garbled letters appear on the passport or boarding pass, fix them with
`python3 ~/ComfyUI/edit.py social/2026-12-comfyui/raw/02-raw.png "remove all writing from the passport and boarding pass, keep them blank"`.
