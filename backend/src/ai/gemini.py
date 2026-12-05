from base import APIlatform
import genai
class GeminiAPI(AIPlatform):
    def __init__(self,api_key:str ,system_prompt:str =None):
        self.api_key=api_key
        self.system_promt=system_prompt
        genai.configure(api_key=self.api_key)
        self.model=genai.GenerativeModel("gemini-2.5-flash")

    def chat(self,promt:str)->str:
        if self.system_promt:
            prompt=f"{self.system_promt}\n\n{promt}"
        response=self.modle.generate_content(prompt)
        return response.text

