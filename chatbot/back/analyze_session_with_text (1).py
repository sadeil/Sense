import librosa
import requests
import numpy as np
import tensorflow as tf
import speech_recognition as sr
import os
from gtts import gTTS
import pygame
import time
import edge_tts
import asyncio

import dream_weaver

MODEL_PATH = "voice_paint_full_model.h5"
CLASSES = ['FEARFUL', 'NEUTRAL', 'SAD']
CHUNK_SIZE = 3.0
LANGUAGE_CODE = "ar-JO"


def play_audio(filename):
    pygame.mixer.init()
    pygame.mixer.music.load(filename)
    pygame.mixer.music.play()
    while pygame.mixer.music.get_busy():
        time.sleep(1)
    pygame.mixer.quit()
    os.remove(filename)


import requests
import pygame
import os
import time

ELEVENLABS_KEY = "sk_67d1e68bfbf1d19b749d161f1167d22da4e06712e51f1f7b"
VOICE_ID = "jAAHNNqlbAX9iWjJPEtE"


def speak_response(text):
    print("\n🔊 TETA IS SPEAKING (ElevenLabs Human Voice)...")
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}"
    headers = {
        "Accept": "audio/mpeg",
        "Content-Type": "application/json",
        "xi-api-key": ELEVENLABS_KEY
    }
    data = {
        "text": text,
        "model_id": "eleven_multilingual_v2",
        "voice_settings": {
            "stability": 0.5,
            "similarity_boost": 0.75
        }
    }
    try:
        response = requests.post(url, json=data, headers=headers)
        if response.status_code == 200:
            filename = "teta_human.mp3"
            with open(filename, "wb") as f:
                f.write(response.content)
            pygame.mixer.init()
            pygame.mixer.music.load(filename)
            pygame.mixer.music.play()
            while pygame.mixer.music.get_busy():
                time.sleep(0.1)
            pygame.mixer.quit()
        else:
            print(f"❌ ElevenLabs Error: {response.text}")
    except Exception as e:
        print(f"❌ Connection Error: {e}")


def listen_to_child():
    r = sr.Recognizer()
    with sr.Microphone() as source:
        print("\n" + "🎤" * 20)
        print("   LISTENING... (Tell Teta what scared you)")
        print("   🎤" * 20)
        r.adjust_for_ambient_noise(source)
        try:
            audio = r.listen(source, timeout=5)
            print("   ⏳ Thinking...")
            text = r.recognize_google(audio, language=LANGUAGE_CODE)
            print(f"   >> Child Said: '{text}'")
            return text
        except sr.WaitTimeoutError:
            print("   (No voice detected)")
            return None
        except sr.UnknownValueError:
            print("   (Could not understand)")
            return None


def normalize_arabic(text):
    text = text.replace("أ", "ا").replace("إ", "ا").replace("آ", "ا")
    text = text.replace("ة", "ه").replace("ي", "ى").replace("ئ", "ي")
    return text.lower()


def apply_advanced_logic(voice_emotion, text):
    clean_text = normalize_arabic(text)
    fear_words = ['خايف', 'خايفه', 'رعب', 'مرعوب', 'لا', 'بديش', 'ما بدي', 'scared', 'no', 'fear']
    for w in fear_words:
        if w in clean_text: return "FEARFUL (Verbal)"
    return voice_emotion


def start_session(file_path):
    print("\n" + "=" * 80)
    print(f"🚀 STARTING BRAVE-JOURNAL SESSION: {file_path}")
    print("=" * 80)

    if not os.path.exists(MODEL_PATH): return
    model = tf.keras.models.load_model(MODEL_PATH)
    recognizer = sr.Recognizer()

    y_full, sr_librosa = librosa.load(file_path, duration=None)
    total_duration = librosa.get_duration(y=y_full, sr=sr_librosa)

    fear_detected = False

    print(f"{'TIME':<12} | {'AI DIAGNOSIS':<20} | {'TRANSCRIPT (Arabic)'}")
    print("-" * 80)

    cursor = 0.0
    while cursor < total_duration:
        text_log = "..."
        has_speech = False
        try:
            with sr.AudioFile(file_path) as source:
                chunk = recognizer.record(source, offset=cursor, duration=CHUNK_SIZE)
                text_log = recognizer.recognize_google(chunk, language=LANGUAGE_CODE)
                has_speech = True
        except:
            pass

        if has_speech:
            start = int(cursor * sr_librosa)
            end = int((cursor + CHUNK_SIZE) * sr_librosa)
            audio_chunk = y_full[start:end]
            audio_chunk, _ = librosa.effects.trim(audio_chunk, top_db=20)
            target = int(CHUNK_SIZE * sr_librosa)
            if len(audio_chunk) > 500:
                while len(audio_chunk) < target:
                    audio_chunk = np.concatenate((audio_chunk, audio_chunk))
                audio_chunk = audio_chunk[:target]

                mfcc = librosa.feature.mfcc(y=audio_chunk, sr=sr_librosa, n_mfcc=40)
                if mfcc.shape[1] > 100:
                    mfcc = mfcc[:, :100]
                else:
                    mfcc = np.pad(mfcc, ((0, 0), (0, 100 - mfcc.shape[1])))

                pred = model.predict(np.expand_dims(mfcc.T, axis=0), verbose=0)[0]
                voice_emotion = CLASSES[np.argmax(pred)].upper()
                final_diagnosis = apply_advanced_logic(voice_emotion, text_log)

                print(f"{cursor:04.1f}s-{cursor + 3:04.1f}s  | {final_diagnosis:<20} | {text_log}")
                if "FEAR" in final_diagnosis:
                    fear_detected = True

        cursor += CHUNK_SIZE

    print("-" * 80)

    if fear_detected:
        print("\n🚨 FEAR DETECTED. ACTIVATING INTERVENTION...")
        print("🗣️ AI: 'Habibi, tell me... what scared you?'")
        speak_response("يا حبيبي، احكيلي شو يلي خوفك؟")

        child_fear = listen_to_child()

        if child_fear:
            print("\n✨ Generating magical story...")
            story = dream_weaver.generate_story(child_fear)
            print("\n" + "*" * 60)
            print(f"📖 TETA AI SAYS: {story}")
            print("*" * 60)
            speak_response(story)
        else:
            print("❌ No response heard. Session ended.")

    else:
        print("\n✅ No fear detected. Session logged.")


if __name__ == "__main__":
    if os.path.exists("test.wav"):
        start_session("test.wav")
    else:
        print("Please record 'test.wav' first!")
