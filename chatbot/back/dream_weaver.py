from openai import OpenAI
import os

MY_API_KEY = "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"

def generate_story(child_fear):
    client = OpenAI(
        base_url="https://openrouter.ai/api/v1",
        api_key=MY_API_KEY,
    )
    prompt_content = """
        You are a gentle Palestinian grandmother (Teta).
        A child is scared of: \"""" + child_fear + """\".

        Task: Write a ONE-sentence reassuring response in Levantine Arabic (Ammiya).

        CRITICAL CULTURAL RULES:
        1. NEVER mention Angels (Mala'ika), Prophets, or God/Allah directly.
        2. NEVER say the "Angels are playing" or "God is angry". This is offensive.
        3. Use NATURE metaphors only: Clouds clapping, Wind whistling, Mountains protecting us.
        4. Use terms: 'ya habibi', 'ya teta', 'ya rouhi'.
        5. Keep it grounded and safe (e.g., "The house is strong," "The blanket is a shield").

        Example Input: "Sout el Qasf" (Sound of bombing)
        Example Output: "يا روحي، هاد صوت الرعد عم يضرب على الطبل، بس احنا هون بأمان والبيت قوي."
        """

    try:
        completion = client.chat.completions.create(
            model="google/gemini-2.0-flash-001",
            messages=[
                {"role": "system", "content": "You are a comforting Palestinian grandmother."},
                {"role": "user", "content": prompt_content}
            ]
        )
        story = completion.choices[0].message.content
        return story
    except Exception as e:
        return "يا روحي لا تخاف، احنا هون جنبك وكل شي تمام!"